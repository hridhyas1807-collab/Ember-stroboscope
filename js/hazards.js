(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  class CharcoalDraft {
    constructor(config) {
      this.x = config.x;
      this.y = config.y;
      this.width = config.width || 46;
      this.height = config.height || 18;
      this.axis = config.axis || "x"; // "x" or "y"
      this.minPos = config.minPos !== undefined ? config.minPos : this.x - 80;
      this.maxPos = config.maxPos !== undefined ? config.maxPos : this.x + 80;
      this.speed = config.speed || 95;
      this.dir = config.dir || 1;
      this.damage = config.damage || 35;
      this.flicker = 0;
    }

    update(dt) {
      this.flicker += dt * 10;
      if (this.axis === "x") {
        this.x += this.speed * this.dir * dt;
        if (this.x <= this.minPos) {
          this.x = this.minPos;
          this.dir = 1;
        } else if (this.x + this.width >= this.maxPos) {
          this.x = this.maxPos - this.width;
          this.dir = -1;
        }
      } else {
        this.y += this.speed * this.dir * dt;
        if (this.y <= this.minPos) {
          this.y = this.minPos;
          this.dir = 1;
        } else if (this.y + this.height >= this.maxPos) {
          this.y = this.maxPos - this.height;
          this.dir = -1;
        }
      }
    }

    checkPlayerCollision(player) {
      if (!player || !player.alive) return false;
      return (
        player.x < this.x + this.width - 4 &&
        player.x + player.width > this.x + 4 &&
        player.y < this.y + this.height - 4 &&
        player.y + player.height > this.y + 4
      );
    }

    render(ctx) {
      ctx.save();
      const pulse = 0.7 + Math.sin(this.flicker) * 0.3;
      const cx = this.x + this.width / 2;
      const cy = this.y + this.height / 2;

      const glow = ctx.createRadialGradient(
        cx,
        cy,
        4,
        cx,
        cy,
        Math.max(this.width, this.height) * 0.9
      );
      glow.addColorStop(0, `rgba(255, 110, 30, ${0.65 * pulse})`);
      glow.addColorStop(0.6, `rgba(230, 57, 70, ${0.35 * pulse})`);
      glow.addColorStop(1, "rgba(230, 57, 70, 0)");

      ctx.fillStyle = glow;
      ctx.fillRect(this.x - 16, this.y - 16, this.width + 32, this.height + 32);

      // Core ember stream
      ctx.fillStyle = `rgba(255, 85, 25, ${0.85 * pulse})`;
      ctx.strokeStyle = "#ffb347";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(this.x, this.y, this.width, this.height, 8);
      ctx.fill();
      ctx.stroke();

      // Inner hot coals
      ctx.fillStyle = "#ffe082";
      for (let i = 0; i < 3; i++) {
        const ox = this.x + 10 + i * ((this.width - 20) / 2);
        const oy = cy + Math.sin(this.flicker + i * 2) * 3;
        ctx.beginPath();
        ctx.arc(ox, oy, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  EmberGame.CharcoalDraft = CharcoalDraft;
})(window);
