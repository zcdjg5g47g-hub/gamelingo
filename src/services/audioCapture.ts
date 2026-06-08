export type AudioChunkCallback = (chunk: Float32Array) => void;
export type AudioLevelCallback = (level: number) => void;

export class AudioCaptureService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private isCapturing = false;
  private onChunk: AudioChunkCallback | null = null;
  private onLevel: AudioLevelCallback | null = null;
  private analyserNode: AnalyserNode | null = null;
  private animationFrameId: number | null = null;

  constructor(
    onChunk?: AudioChunkCallback,
    onLevel?: AudioLevelCallback
  ) {
    this.onChunk = onChunk ?? null;
    this.onLevel = onLevel ?? null;
  }

  async start(): Promise<void> {
    if (this.isCapturing) return;

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        },
      });

      this.audioContext = new AudioContext({ sampleRate: 16000 });
      const source = this.audioContext.createMediaStreamSource(this.stream);

      // Set up analyser for audio level visualization
      this.analyserNode = this.audioContext.createAnalyser();
      this.analyserNode.fftSize = 256;
      source.connect(this.analyserNode);

      // Start level monitoring
      this.startLevelMonitor();

      // Set up MediaRecorder for chunking
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      this.mediaRecorder = new MediaRecorder(this.stream, { mimeType });
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && this.onChunk) {
          // Convert blob to Float32Array for WS transmission
          this.blobToFloat32(event.data).then((float32) => {
            this.onChunk?.(float32);
          });
        }
      };

      this.mediaRecorder.start(200); // Chunk every 200ms
      this.isCapturing = true;
    } catch (error) {
      console.error('Failed to start audio capture:', error);
      throw error;
    }
  }

  stop(): void {
    this.isCapturing = false;

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.mediaRecorder = null;
    this.analyserNode = null;
  }

  get isActive(): boolean {
    return this.isCapturing;
  }

  private startLevelMonitor(): void {
    if (!this.analyserNode || !this.onLevel) return;

    const bufferLength = this.analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const tick = () => {
      if (!this.analyserNode || !this.onLevel) return;
      this.analyserNode.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b, 0) / bufferLength;
      const level = Math.min(average / 128, 1);
      this.onLevel(level);
      this.animationFrameId = requestAnimationFrame(tick);
    };

    tick();
  }

  private async blobToFloat32(blob: Blob): Promise<Float32Array> {
    const arrayBuffer = await blob.arrayBuffer();
    // For Opus in webm, we send the raw ArrayBuffer
    // The server side will decode it
    return new Float32Array(arrayBuffer);
  }
}

export function createAudioCapture(
  onChunk?: AudioChunkCallback,
  onLevel?: AudioLevelCallback
): AudioCaptureService {
  return new AudioCaptureService(onChunk, onLevel);
}