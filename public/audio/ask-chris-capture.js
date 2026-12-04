/* Worklet: mono, resampled 16 kHz signed PCM; no recording or persistence. */
class AskChrisCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samples = [];
    this.sum = 0;
    this.count = 0;
    this.phase = 0;
  }
  process(inputs) {
    const input = inputs[0]?.[0];
    if (!input) return true;
    for (const value of input) {
      this.sum += value;
      this.count++;
      this.phase += 16000;
      if (this.phase >= sampleRate) {
        this.phase -= sampleRate;
        const sample = Math.max(-1, Math.min(1, this.sum / this.count));
        this.samples.push(Math.round(sample * (sample < 0 ? 32768 : 32767)));
        this.sum = 0;
        this.count = 0;
      }
      if (this.samples.length === 2048) {
        const bytes = new ArrayBuffer(4096),
          view = new DataView(bytes);
        let energy = 0;
        this.samples.forEach((s, i) => {
          view.setInt16(i * 2, s, true);
          energy += (s / 32768) ** 2;
        });
        this.port.postMessage({ bytes, level: Math.sqrt(energy / 2048) }, [
          bytes,
        ]);
        this.samples = [];
      }
    }
    return true;
  }
}
registerProcessor("ask-chris-capture", AskChrisCapture);
