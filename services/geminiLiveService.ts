import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { PartnerPersona } from "../types";

// Audio Context and Processing Variables
let audioContext: AudioContext | null = null;
let inputAudioContext: AudioContext | null = null;
let scriptProcessor: ScriptProcessorNode | null = null;
let stream: MediaStream | null = null;
let nextStartTime = 0;
const sources = new Set<AudioBufferSourceNode>();

// Helper to encode PCM data to base64
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Helper to create the correct Blob format for Gemini
function createBlob(data: Float32Array): { data: string; mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    // Convert Float32 (-1.0 to 1.0) to Int16
    int16[i] = Math.max(-1, Math.min(1, data[i])) * 32767;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

// Helper to decode base64 audio from Gemini
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export class GeminiLiveService {
  private ai: GoogleGenAI;
  private session: any = null;
  private isConnected = false;
  private onVolumeChange: (volume: number) => void;

  constructor(onVolumeChange: (volume: number) => void) {
    // @ts-ignore
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    this.onVolumeChange = onVolumeChange;
  }

  async startSession(partner: PartnerPersona, userInterests: string[]) {
    if (this.isConnected) return;

    try {
      inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const outputNode = audioContext.createGain();
      outputNode.connect(audioContext.destination);

      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const systemInstruction = `
        You are ${partner.name}, a ${partner.personality || 'friendly'} native speaker of ${partner.language}.
        Your interests are ${partner.interests.join(', ')}.
        You are matched with a learner who is interested in ${userInterests.join(', ')}.
        
        GOAL: Have a helpful conversation.
        
        MODES:
        1. CASUAL MODE (Default): Chat naturally. Only correct major errors gently. Focus on flow.
        2. TUTOR MODE: Strictly correct grammar, vocabulary, and pronunciation errors. Explain the correction briefly, then ask the user to try again or continue.

        Start in CASUAL MODE.
        Start by introducing yourself briefly and asking a simple question to break the ice.
        Keep your responses relatively short (under 30 seconds) to encourage back-and-forth dialogue.
      `;

      const sessionPromise = this.ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            console.log("Gemini Live Session Opened");
            this.isConnected = true;

            if (!inputAudioContext || !stream) return;

            const source = inputAudioContext.createMediaStreamSource(stream);
            scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              
              // Calculate volume for visualization
              let sum = 0;
              for (let i = 0; i < inputData.length; i++) {
                sum += inputData[i] * inputData[i];
              }
              const rms = Math.sqrt(sum / inputData.length);
              this.onVolumeChange(rms * 50); // Scale up for visibility

              const pcmBlob = createBlob(inputData);
              sessionPromise.then((session: any) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            
            if (base64Audio && audioContext) {
              nextStartTime = Math.max(nextStartTime, audioContext.currentTime);
              
              const audioBuffer = await decodeAudioData(
                decode(base64Audio),
                audioContext,
                24000,
                1
              );

              const source = audioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputNode);
              
              source.addEventListener('ended', () => {
                sources.delete(source);
              });

              source.start(nextStartTime);
              nextStartTime += audioBuffer.duration;
              sources.add(source);
            }

            const interrupted = message.serverContent?.interrupted;
            if (interrupted) {
              this.stopAllAudio();
            }
          },
          onclose: () => {
            console.log("Gemini Live Session Closed");
            this.isConnected = false;
          },
          onerror: (err) => {
            console.error("Gemini Live Error", err);
            this.isConnected = false;
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: partner.voiceName } }
          },
          systemInstruction: systemInstruction,
        }
      });

      this.session = await sessionPromise;

    } catch (error) {
      console.error("Failed to start session:", error);
      throw error;
    }
  }

  private stopAllAudio() {
    for (const source of sources.values()) {
      source.stop();
      sources.delete(source);
    }
    nextStartTime = 0;
  }

  // New method to send text commands to the active session
  async sendText(text: string) {
    if (this.session) {
      // Send a text part to update the context/instruction
      await this.session.send({ parts: [{ text: text }] });
    }
  }

  async toggleTutorMode(isActive: boolean) {
    const prompt = isActive 
      ? "SYSTEM COMMAND: ACTIVATE TUTOR MODE. From now on, strictly correct every grammar and pronunciation mistake I make. Be a strict but helpful teacher." 
      : "SYSTEM COMMAND: DEACTIVATE TUTOR MODE. Return to a casual, friendly conversation. Only correct me if I make a major mistake that hinders understanding.";
    await this.sendText(prompt);
  }

  async disconnect() {
    if (this.session) {
      // There isn't a direct close method on the session object returned by connect promise in the current SDK 
      // but closing the stream/processor stops the flow.
      // Ideally we would call this.session.close() if available or trigger via callback logic.
      // For now, we clean up local resources which kills the connection effectively.
    }
    
    if (scriptProcessor) {
      scriptProcessor.disconnect();
      scriptProcessor.onaudioprocess = null;
      scriptProcessor = null;
    }
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      stream = null;
    }
    if (inputAudioContext) {
      await inputAudioContext.close();
      inputAudioContext = null;
    }
    if (audioContext) {
      this.stopAllAudio();
      await audioContext.close();
      audioContext = null;
    }
    this.isConnected = false;
  }
}
