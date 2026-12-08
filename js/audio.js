(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  class AudioManager {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    _ensureCtx() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    _tone(freq, endFreq, duration, type = "sine", gainVal = 0.12) {
      const ctx = this._ensureCtx();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(30, endFreq),
        ctx.currentTime + duration
      );

      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    }

    playJump() {
      this._tone(210, 420, 0.12, "triangle", 0.1);
    }

    playFlash() {
      this._tone(880, 260, 0.16, "sawtooth", 0.09);
    }

    playFreeze() {
      this._tone(520, 1040, 0.22, "sine", 0.12);
    }

    playDamage() {
      this._tone(180, 65, 0.24, "square", 0.14);
    }

    playLevelComplete() {
      this._tone(440, 660, 0.18, "triangle", 0.12);
      setTimeout(() => this._tone(660, 880, 0.25, "triangle", 0.12), 130);
    }
  }

  EmberGame.audio = new AudioManager();
})(window);
