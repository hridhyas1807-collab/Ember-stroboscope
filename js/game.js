(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  const STATES = {
    MENU: "MENU",
    LEVEL_SELECT: "LEVEL_SELECT",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY",
  };

  class GameEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.width = canvas.width;
      this.height = canvas.height;

      this.state = STATES.MENU;
      this.currentLevelIndex = 0;
      this.elapsedTime = 0;
      this.lastTimestamp = 0;
      this.rafId = null;
      this.cameraShake = 0;

      this.level = null;
      this.player = null;
      this.stroboscope = null;
      this.gears = [];
      this.water = null;
      this.hazards = [];
      this.particles = null;
      this.levers = [];
      this.exitDoor = null;
      this.tutorialText = "";
    }

    start() {
      this.lastTimestamp = performance.now();
      const loop = (timestamp) => {
        const rawDt = (timestamp - this.lastTimestamp) / 1000;
        this.lastTimestamp = timestamp;
        const dt = Math.min(rawDt, 0.05);

        this.update(dt);
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    update(dt) {
      if (this.state !== STATES.PLAYING) {
        return;
      }
      this.elapsedTime += dt;
      if (this.cameraShake > 0) {
        this.cameraShake = Math.max(0, this.cameraShake - dt * 18);
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.clearRect(0, 0, this.width, this.height);

      if (this.cameraShake > 0) {
        const dx = (Math.random() - 0.5) * this.cameraShake;
        const dy = (Math.random() - 0.5) * this.cameraShake;
        ctx.translate(dx, dy);
      }

      // Base dark industrial backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, "#121015");
      grad.addColorStop(1, "#090a0e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.restore();
    }
  }

  EmberGame.STATES = STATES;
  EmberGame.GameEngine = GameEngine;
})(window);
