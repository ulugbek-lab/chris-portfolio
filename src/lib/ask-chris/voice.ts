import { GoogleGenAI, Modality, type Session, type LiveServerMessage } from '@google/genai';
import type { Locale } from '@/i18n/config';
import { assistantNavigation } from './navigation';

export type VoiceState = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking' | 'muted' | 'disconnected' | 'error';
type Events = {
  state: (state: VoiceState) => void;
  error: (code: string) => void;
  level: (value: number) => void;
  transcript: (role: 'user' | 'assistant', text: string, finished: boolean) => void;
  link: (id: string) => void;
};
export class PortfolioVoice {
  private session?: Session;
  private stream?: MediaStream;
  private input?: AudioContext;
  private output?: AudioContext;
  private source?: MediaStreamAudioSourceNode;
  private capture?: AudioWorkletNode;
  private silent?: GainNode;
  private playback = new Set<AudioBufferSourceNode>();
  private playAt = 0;
  private deadline?: ReturnType<typeof setTimeout>;
  private connectTimer?: ReturnType<typeof setTimeout>;
  private silence?: ReturnType<typeof setTimeout>;
  private abort = new AbortController();
  private closed = false;
  private muted = false;
  private talking = false;
  private turnDone = false;
  constructor(private events: Events, private locale: Locale) {}
  private state(state: VoiceState) { if (!this.closed) this.events.state(this.muted && state !== 'connecting' ? 'muted' : state); }
  async start(challenge: string) {
    this.state('connecting');
    this.connectTimer = setTimeout(() => this.fail('CONNECTION'), 25000);
    try {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) throw new Error('UNSUPPORTED');
      // Resume playback in the explicit button gesture, before any network await.
      this.output = new AudioContext({ sampleRate: 24000 });
      await this.output.resume();
      if (this.closed) return;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (this.closed) { stream.getTracks().forEach(t => t.stop()); return; }
      this.stream = stream;
      stream.getAudioTracks().forEach(t => t.addEventListener('ended', this.trackEnded));
      this.input = new AudioContext({ sampleRate: 16000 });
      await this.input.audioWorklet.addModule('/audio/ask-chris-capture.js');
      if (this.closed) return;
      await this.input.resume();
      this.source = this.input.createMediaStreamSource(stream);
      this.capture = new AudioWorkletNode(this.input, 'ask-chris-capture');
      this.silent = this.input.createGain(); this.silent.gain.value = 0;
      this.source.connect(this.capture); this.capture.connect(this.silent); this.silent.connect(this.input.destination);
      const response = await fetch('/api/ask-chris/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ locale: this.locale, challenge }), signal: this.abort.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.code || 'UNAVAILABLE');
      if (this.closed) return;
      const remaining = data.expiresAt - Date.now();
      if (!(remaining > 0 && remaining <= 180000)) throw new Error('CONNECTION');
      this.deadline = setTimeout(() => this.stop(), remaining);
      const ai = new GoogleGenAI({ apiKey: data.token, httpOptions: { apiVersion: 'v1beta', retryOptions: { attempts: 1 } } });
      const session = await ai.live.connect({ model: data.model, config: { responseModalities: [Modality.AUDIO] }, callbacks: {
        onmessage: message => { if (!this.closed) { try { this.message(message); } catch { this.fail('CONNECTION'); } } },
        onerror: () => this.fail('CONNECTION'),
        onclose: event => { if (!this.closed) { if (event.code === 1000) this.stop(); else this.fail(event.code === 1008 ? 'QUOTA_EXHAUSTED' : 'CONNECTION'); } },
      } });
      if (this.closed) { session.close(); return; }
      this.session = session;
      clearTimeout(this.connectTimer);
      this.capture.port.onmessage = ({ data: frame }: MessageEvent<{ bytes: ArrayBuffer; level: number }>) => {
        if (this.closed || this.muted || !this.session) return;
        try {
          this.events.level(frame.level);
          if (frame.level > .025 && !this.playback.size) {
            this.talking = true; this.state('listening'); clearTimeout(this.silence);
            this.silence = setTimeout(() => { if (this.talking && !this.closed) { this.talking = false; this.state('thinking'); } }, 850);
          }
          const bytes = new Uint8Array(frame.bytes);
          let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte);
          this.session.sendRealtimeInput({ audio: { data: btoa(binary), mimeType: 'audio/pcm;rate=16000' } });
        } catch { this.fail('CONNECTION'); }
      };
      this.state('listening');
      session.sendClientContent({ turns: [{ role: 'user', parts: [{ text: this.locale === 'ko' ? '한국어로 크리스의 AI 포트폴리오 도우미 유키라고 짧게 소개하고 무엇이 궁금한지 물어보세요.' : "Briefly introduce yourself as Yuki, Chris's AI portfolio assistant and ask what I would like to know." }] }], turnComplete: true });
    } catch (error) {
      if (this.closed) return;
      const name = error instanceof Error ? error.name : '';
      const code = name === 'NotAllowedError' || name === 'SecurityError' ? 'PERMISSION' : name === 'NotFoundError' || name === 'NotReadableError' ? 'MICROPHONE' : error instanceof Error ? error.message : 'CONNECTION';
      this.fail(code);
    }
  }
  private trackEnded = () => this.fail('MICROPHONE');
  private message(message: LiveServerMessage) {
    const content = message.serverContent;
    if (content?.interrupted) { this.clearPlayback(); this.state('listening'); }
    if (content?.inputTranscription?.text) this.events.transcript('user', content.inputTranscription.text, Boolean(content.inputTranscription.finished));
    if (content?.outputTranscription?.text) this.events.transcript('assistant', content.outputTranscription.text, Boolean(content.outputTranscription.finished));
    for (const part of content?.modelTurn?.parts ?? []) {
      if (part.inlineData?.data && part.inlineData.mimeType?.startsWith('audio/pcm')) this.play(part.inlineData.data, part.inlineData.mimeType);
    }
    if (content?.turnComplete) {
      this.turnDone = true;
      if (!this.playback.size) this.state('listening');
      // Close transcript segments even if the service omits finished flags.
      this.events.transcript('user', '', true); this.events.transcript('assistant', '', true);
    }
    for (const call of message.toolCall?.functionCalls ?? []) {
      const id = typeof call.args?.id === 'string' ? call.args.id : '';
      const valid = call.name === 'show_portfolio_link' && assistantNavigation(this.locale).some(item => item.id === id);
      if (valid) this.events.link(id);
      this.session?.sendToolResponse({ functionResponses: [{ id: call.id, name: call.name, response: { offered: valid } }] });
    }
    if (message.goAway) this.stop(); // No automatic reconnect or retry.
  }
  private play(base64: string, mime: string) {
    clearTimeout(this.silence); this.talking = false;
    if (!this.output || this.closed) return;
    const binary = atob(base64), bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const view = new DataView(bytes.buffer);
    const sampleRate = Number(/rate=(\d+)/.exec(mime)?.[1] || 24000);
    if (sampleRate !== 24000 || bytes.length % 2) throw new Error('audio format');
    // Bound buffered playback even if the service produces faster than realtime.
    if (this.playAt - this.output.currentTime > 45) throw new Error('audio buffer');
    const buffer = this.output.createBuffer(1, bytes.length / 2, sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 32768;
    const source = this.output.createBufferSource(); source.buffer = buffer; source.connect(this.output.destination);
    this.turnDone = false; this.playback.add(source); this.state('speaking');
    source.onended = () => { source.disconnect(); this.playback.delete(source); if (!this.playback.size && this.turnDone) this.state('listening'); };
    this.playAt = Math.max(this.playAt, this.output.currentTime); source.start(this.playAt); this.playAt += buffer.duration;
  }
  private clearPlayback() {
    this.playback.forEach(source => { source.onended = null; try { source.stop(); } catch {} source.disconnect(); });
    this.playback.clear(); this.playAt = 0; this.turnDone = true;
  }
  toggleMute() {
    if (!this.session || this.closed) return false;
    this.muted = !this.muted;
    this.stream?.getAudioTracks().forEach(track => { track.enabled = !this.muted; });
    clearTimeout(this.silence); this.talking = false; this.events.level(0);
    try { if (this.muted) this.session.sendRealtimeInput({ audioStreamEnd: true }); } catch { this.fail('CONNECTION'); }
    this.state(this.playback.size ? 'speaking' : 'listening');
    return this.muted;
  }
  private fail(code: string) {
    if (this.closed) return;
    this.stop(); this.events.error(code); this.events.state('error');
  }
  stop() {
    if (this.closed) return;
    this.closed = true; this.abort.abort();
    clearTimeout(this.deadline); clearTimeout(this.connectTimer); clearTimeout(this.silence);
    this.stream?.getTracks().forEach(track => { track.removeEventListener('ended', this.trackEnded); track.stop(); });
    if (this.capture) { this.capture.port.onmessage = null; this.capture.port.close(); this.capture.disconnect(); }
    this.source?.disconnect(); this.silent?.disconnect(); this.clearPlayback();
    try { this.session?.close(); } catch {}
    if (this.input?.state !== 'closed') void this.input?.close().catch(() => {});
    if (this.output?.state !== 'closed') void this.output?.close().catch(() => {});
    this.events.level(0); this.events.state('disconnected');
  }
}
