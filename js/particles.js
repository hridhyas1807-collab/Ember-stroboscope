(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  class ParticleSystem {
    constructor() {
      this.particles = [];
    }

    clear() {
      this.particles = [];
    }

    spawnEmber(x, y) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 26,
        vy: -25 - Math.random() * 45,
        life: 1.2 + Math.random() * 1.4,
        maxLife: 2.6,
        size: 1.5 + Math.random() * 2.5,
        color: Math.random() > 0.35 ? "#ff8c32" : "#ffd166",
      });
    }

    spawnBurst(x, y, color = "#5ef2ff", count = 14) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 40 + Math.random() * 130;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.35 + Math.random() * 0.4,
          maxLife: 0.75,
          size: 2 + Math.random() * 2.5,
          color,
        });
      }
    }

    update(dt, width, height) {
      if (Math.random() < 0.35) {
        this.spawnEmber(Math.random() * width, height - 10);
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }

    render(ctx) {
      ctx.save();
      for (const p of this.particles) {
        const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  EmberGame.ParticleSystem = ParticleSystem;
})(window);
