(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  class WaterSystem {
    constructor(config = {}) {
      this.roomHeight = config.roomHeight || 540;
      this.startY = config.startY !== undefined ? config.startY : 532;
      this.minY = config.minY !== undefined ? config.minY : 90;
      this.riseSpeed = config.riseSpeed || 6; // pixels per second
      this.levelY = this.startY;
      this.wavePhase = 0;
    }

    reset(config = {}) {
      if (config.startY !== undefined) this.startY = config.startY;
      if (config.minY !== undefined) this.minY = config.minY;
      if (config.riseSpeed !== undefined) this.riseSpeed = config.riseSpeed;
      this.levelY = this.startY;
      this.wavePhase = 0;
    }

    update(dt) {
      this.wavePhase += dt * 3.2;
      if (this.levelY > this.minY) {
        this.levelY = Math.max(this.minY, this.levelY - this.riseSpeed * dt);
      }
    }

    getPercent() {
      const total = this.startY - this.minY;
      if (total <= 0) return 100;
      const risen = this.startY - this.levelY;
      return Math.max(0, Math.min(100, Math.round((risen / total) * 100)));
    }

    isPointSubmerged(y) {
      return y >= this.levelY;
    }

    isPlayerSubmerged(player) {
      if (!player || !player.alive) return false;
      return player.y + player.height * 0.65 >= this.levelY;
    }

    render(ctx, width) {
      if (this.levelY >= this.roomHeight) return;

      ctx.save();
      const grad = ctx.createLinearGradient(0, this.levelY, 0, this.roomHeight);
      grad.addColorStop(0, "rgba(46, 196, 255, 0.45)");
      grad.addColorStop(0.35, "rgba(18, 118, 178, 0.68)");
      grad.addColorStop(1, "rgba(6, 40, 72, 0.88)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, this.roomHeight);
      for (let x = 0; x <= width; x += 24) {
        const wave = Math.sin(x * 0.03 + this.wavePhase) * 3.5;
        ctx.lineTo(x, this.levelY + wave);
      }
      ctx.lineTo(width, this.roomHeight);
      ctx.closePath();
      ctx.fill();

      // Surface foam line
      ctx.strokeStyle = "rgba(165, 238, 255, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const wave = Math.sin(x * 0.03 + this.wavePhase) * 3.5;
        if (x === 0) ctx.moveTo(x, this.levelY + wave);
        else ctx.lineTo(x, this.levelY + wave);
      }
      ctx.stroke();

      ctx.restore();
    }
  }

  class ControlLever {
    constructor(config) {
      this.x = config.x;
      this.y = config.y;
      this.isLower = Boolean(config.isLower);
      this.activated = false;
      this.submerged = false;
      this.label = config.label || (this.isLower ? "LOWER LEVER" : "UPPER LEVER");
    }

    update(water, elapsedTime) {
      const cycleSubmerged = this.isLower && Math.floor(elapsedTime / 10) % 2 === 1;
      const waterSubmerged = water ? water.isPointSubmerged(this.y + 8) : false;
      this.submerged = cycleSubmerged || waterSubmerged;
    }

    canActivate(player) {
      if (this.submerged || this.activated || !player || !player.alive) return false;
      const px = player.x + player.width / 2;
      const py = player.y + player.height / 2;
      return Math.hypot(px - this.x, py - this.y) < 42;
    }

    render(ctx) {
      ctx.save();
      ctx.fillStyle = this.submerged ? "#1f3b4d" : "#2e3342";
      ctx.strokeStyle = this.submerged
        ? "#2ec4ff"
        : this.activated
        ? "#4ade80"
        : "#ffb347";
      ctx.lineWidth = 2;
      ctx.fillRect(this.x - 10, this.y, 20, 14);
      ctx.strokeRect(this.x - 10, this.y, 20, 14);

      // Lever arm
      const angle = this.activated ? 0.55 : -0.55;
      ctx.strokeStyle = this.submerged ? "#5289a8" : "#edf0f5";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y + 4);
      ctx.lineTo(this.x + Math.sin(angle) * 22, this.y + 4 - Math.cos(angle) * 22);
      ctx.stroke();

      ctx.fillStyle = this.submerged ? "#7dd3fc" : "#edf0f5";
      ctx.font = "bold 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        this.submerged ? "SUBMERGED" : this.activated ? "ACTIVE" : "[E] LEVER",
        this.x,
        this.y - 22
      );
      ctx.restore();
    }
  }

  EmberGame.WaterSystem = WaterSystem;
  EmberGame.ControlLever = ControlLever;
})(window);
