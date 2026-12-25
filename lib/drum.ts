/** A small cut of Drum Coach (github.com/jdcaraujo/drum-coach): its hand rudiments, click and synth drums. */

export type Hand = "R" | "L";

export interface Rudiment {
  key: string;
  name: string;
  steps: Hand[];
  /** Steps per beat */
  subdivision: number;
  accents: number[];
}

const make = (key: string, name: string, sticking: string, subdivision: number, accents: number[]): Rudiment => ({
  key, name, steps: sticking.replace(/ /g, "").split("") as Hand[], subdivision, accents,
});

export const RUDIMENTS: Rudiment[] = [
  make("singles", "Single strokes", "RLRL RLRL RLRL RLRL", 4, [0, 4, 8, 12]),
  make("doubles", "Double strokes", "RRLL RRLL RRLL RRLL", 4, [0, 4, 8, 12]),
  make("paradiddle", "Paradiddle", "RLRR LRLL RLRR LRLL", 4, [0, 4, 8, 12]),
  make("paradiddlediddle", "Paradiddle-diddle", "RLRRLL RLRRLL", 3, [0, 6]),
];

export interface Step {
  /** Counts from the first beat after the count-in */
  n: number;
  time: number;
}

const LOOKAHEAD_S = 0.12;
const TICK_MS = 25;
const COUNT_IN = 4;

export class DrumLoop {
  readonly ctx = new AudioContext();
  private out = this.ctx.createGain();
  private noise: AudioBuffer;
  private timer: number | undefined;
  private next: Step = { n: 0, time: 0 };
  private rudiment = RUDIMENTS[0];
  private stepDur = 0.25;
  /** Recent and upcoming steps, for the playhead and for judging hits */
  steps: Step[] = [];

  constructor() {
    this.out.connect(this.ctx.destination);
    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate / 2, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  /** Audio-clock time of what is coming out of the speaker now. */
  get now() {
    return this.ctx.currentTime - (this.ctx.outputLatency || 0);
  }

  get interval() {
    return this.stepDur;
  }

  async start(rudiment: Rudiment, bpm: number) {
    this.halt();
    await this.ctx.resume();
    this.rudiment = rudiment;
    this.setBpm(bpm);
    // Gain back up after a stop, which mutes anything already scheduled
    this.out.disconnect();
    this.out = this.ctx.createGain();
    this.out.connect(this.ctx.destination);
    this.steps = [];
    this.next = { n: -COUNT_IN * rudiment.subdivision, time: this.ctx.currentTime + 0.1 };
    this.timer = window.setInterval(() => this.tick(), TICK_MS);
    this.tick();
  }

  /** Takes effect from the next step. */
  setBpm(bpm: number) {
    this.stepDur = 60 / bpm / this.rudiment.subdivision;
  }

  halt() {
    window.clearInterval(this.timer);
    this.timer = undefined;
    this.out.disconnect();
  }

  close() {
    this.halt();
    void this.ctx.close();
  }

  private tick() {
    const { steps, subdivision, accents } = this.rudiment;
    while (this.next.time < this.ctx.currentTime + LOOKAHEAD_S) {
      const { n, time } = this.next;
      this.next = { n: n + 1, time: time + this.stepDur };
      this.steps.push({ n, time });
      if (this.steps.length > 64) this.steps.shift();
      if (time < this.ctx.currentTime - 0.03) continue; // timer starved: skip, don't burst
      const i = ((n % steps.length) + steps.length) % steps.length;
      if (n % subdivision === 0) this.click(time, n % (subdivision * 4) === 0);
      if (n >= 0) this.stroke(time, steps[i], accents.includes(i) ? 0.8 : 0.45, this.out);
    }
  }

  private envelope(t: number, peak: number, decay: number, out: AudioNode) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(out);
    return g;
  }

  private click(t: number, down: boolean) {
    const osc = this.ctx.createOscillator();
    osc.type = "square";
    osc.frequency.value = down ? 1760 : 1175;
    osc.connect(this.envelope(t, down ? 0.2 : 0.12, 0.04, this.out));
    osc.start(t);
    osc.stop(t + 0.05);
  }

  private stroke(t: number, hand: Hand, volume: number, out: AudioNode) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = hand === "R" ? 2600 : 1800;
    src.connect(f);
    f.connect(this.envelope(t, volume, 0.12, out));
    src.start(t);
    src.stop(t + 0.15);
  }

  /** The visitor's own stroke, played at once. */
  hit(hand: Hand) {
    void this.ctx.resume();
    this.stroke(this.ctx.currentTime, hand, 1, this.ctx.destination);
  }
}
