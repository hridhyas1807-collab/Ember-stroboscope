(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  class Gear {
    constructor(config) {
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 52;
      this.teeth = config.teeth || 10;
      this.angularSpeed = config.angularSpeed || 2.4;
      this.angle = config.angle || 0;
      this.safeGapAngle = config.safeGapAngle !== undefined ? config.safeGapAngle : -Math.PI / 2;
      this.safeGapWidth = config.safeGapWidth || 0.72;
      this.freezeDuration = config.freezeDuration || 5.0;
      this.freezeTimer = 0;
      this.frozen = false;
    }

    update(dt) {
      if (this.frozen) {
        this.freezeTimer -= dt;
        if (this.freezeTimer <= 0) {
          this.frozen = false;
          this.freezeTimer = 0;
        }
        return;
      }
      this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
    }

    freeze(duration) {
      this.frozen = true;
      this.freezeTimer = duration || this.freezeDuration;
      this.angle = this.safeGapAngle;
    }

    getSafePlatformRect() {
      if (!this.frozen) return null;
      return {
        x: this.x - this.radius * 0.72,
        y: this.y - this.radius - 6,
        w: this.radius * 1.44,
        h: 12,
      };
    }

    checkPlayerCollision(player) {
      if (this.frozen || !player || !player.alive) return false;
      const px = player.x + player.width / 2;
      const py = player.y + player.height / 2;
      const dist = Math.hypot(px - this.x, py - this.y);
      return dist < this.radius + 10;
    }

    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);

      // Safe boarding gap indicator ring (fixed world orientation)
      ctx.strokeStyle = this.frozen ? "#4ade80" : "rgba(255, 179, 71, 0.55)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        this.radius + 10,
        this.safeGapAngle - this.safeGapWidth / 2,
        this.safeGapAngle + this.safeGapWidth / 2
      );
      ctx.stroke();

      ctx.rotate(this.angle);

      // Gear teeth
      const outerR = this.radius + 7;
      const innerR = this.radius - 4;
      ctx.fillStyle = this.frozen ? "#2d4c5a" : "#3a404f";
      ctx.strokeStyle = this.frozen ? "#5ef2ff" : "#70798f";
      ctx.lineWidth = 2;

      ctx.beginPath();
      for (let i = 0; i < this.teeth; i++) {
        const a0 = (i / this.teeth) * Math.PI * 2;
        const a1 = ((i + 0.35) / this.teeth) * Math.PI * 2;
        const a2 = ((i + 0.5) / this.teeth) * Math.PI * 2;
        const a3 = ((i + 0.85) / this.teeth) * Math.PI * 2;

        if (i === 0) {
          ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        } else {
          ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
        }
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner rim & spokes
      ctx.fillStyle = "#191c24";
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = this.frozen ? "#5ef2ff" : "#5b6478";
      ctx.lineWidth = 4;
      for (let s = 0; s < 4; s++) {
        const sa = (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sa) * this.radius * 0.58, Math.sin(sa) * this.radius * 0.58);
        ctx.stroke();
      }

      // Center hub
      ctx.fillStyle = this.frozen ? "#5ef2ff" : "#ff6a1a";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      if (this.frozen) {
        ctx.save();
        const ratio = Math.max(0, this.freezeTimer / this.freezeDuration);
        ctx.fillStyle = "rgba(13, 15, 20, 0.8)";
        ctx.fillRect(this.x - 24, this.y + this.radius + 14, 48, 6);
        ctx.fillStyle = "#5ef2ff";
        ctx.fillRect(this.x - 24, this.y + this.radius + 14, 48 * ratio, 6);
        ctx.restore();
      }
    }
  }

  EmberGame.Gear = Gear;
})(window);
