(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  class StroboscopeSystem {
    constructor(nodes = []) {
      this.nodes = nodes.map((n, idx) => ({
        id: n.id || idx + 1,
        x: n.x,
        y: n.y,
        radius: 18,
        active: false,
        pulsePhase: idx * 1.2,
      }));

      this.flashCooldown = 0.75;
      this.cooldownTimer = 0;
      this.flashPulses = [];
      this.flashRange = 240;
      this.flashConeHalfAngle = Math.PI / 3.2; // ~56 deg half-angle
    }

    getCooldownRatio() {
      if (this.flashCooldown <= 0) return 1;
      return Math.max(0, Math.min(1, 1 - this.cooldownTimer / this.flashCooldown));
    }

    canFlash() {
      return this.cooldownTimer <= 0;
    }

    triggerFlash(player) {
      if (!this.canFlash() || !player || !player.alive) return false;

      this.cooldownTimer = this.flashCooldown;
      const originX = player.x + player.width / 2 + Math.cos(player.aimAngle) * 16;
      const originY = player.y + player.height / 2 - 2 + Math.sin(player.aimAngle) * 16;

      this.flashPulses.push({
        x: originX,
        y: originY,
        angle: player.aimAngle,
        radius: 14,
        maxRadius: this.flashRange,
        alpha: 1,
      });

      if (EmberGame.audio) {
        EmberGame.audio.playFlash();
      }

      return true;
    }

    update(dt) {
      if (this.cooldownTimer > 0) {
        this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
      }

      for (let i = this.flashPulses.length - 1; i >= 0; i--) {
        const p = this.flashPulses[i];
        p.radius += 720 * dt;
        p.alpha = Math.max(0, 1 - p.radius / p.maxRadius);
        if (p.radius >= p.maxRadius) {
          this.flashPulses.splice(i, 1);
        }
      }
    }

    render(ctx, player) {
      // Aim guide
      if (player && player.alive) {
        const ox = player.x + player.width / 2 + Math.cos(player.aimAngle) * 18;
        const oy = player.y + player.height / 2 - 2 + Math.sin(player.aimAngle) * 18;
        ctx.save();
        ctx.strokeStyle = "rgba(255, 179, 71, 0.28)";
        ctx.setLineDash([5, 6]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(
          ox + Math.cos(player.aimAngle) * 130,
          oy + Math.sin(player.aimAngle) * 130
        );
        ctx.stroke();
        ctx.restore();
      }

      // Flash pulses
      for (const p of this.flashPulses) {
        ctx.save();
        const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.radius);
        grad.addColorStop(0, `rgba(255, 240, 180, ${p.alpha * 0.75})`);
        grad.addColorStop(0.55, `rgba(255, 150, 50, ${p.alpha * 0.4})`);
        grad.addColorStop(1, "rgba(255, 120, 20, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.arc(
          p.x,
          p.y,
          p.radius,
          p.angle - this.flashConeHalfAngle,
          p.angle + this.flashConeHalfAngle
        );
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = `rgba(255, 225, 140, ${p.alpha * 0.85})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(
          p.x,
          p.y,
          p.radius,
          p.angle - this.flashConeHalfAngle,
          p.angle + this.flashConeHalfAngle
        );
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  EmberGame.StroboscopeSystem = StroboscopeSystem;
})(window);
