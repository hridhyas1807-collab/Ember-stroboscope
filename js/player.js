(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  class Player {
    constructor(x, y) {
      this.spawnX = x;
      this.spawnY = y;
      this.x = x;
      this.y = y;
      this.width = 26;
      this.height = 38;

      this.vx = 0;
      this.vy = 0;
      this.speed = 240;
      this.jumpForce = -470;
      this.gravity = 1150;
      this.onGround = false;
      this.facing = 1;

      this.health = 100;
      this.maxHealth = 100;
      this.invulnTimer = 0;
      this.aimAngle = 0;
      this.alive = true;
    }

    reset(x, y) {
      this.x = x !== undefined ? x : this.spawnX;
      this.y = y !== undefined ? y : this.spawnY;
      this.vx = 0;
      this.vy = 0;
      this.onGround = false;
      this.health = this.maxHealth;
      this.invulnTimer = 0;
      this.alive = true;
    }

    updateMovement(input, dt) {
      if (!this.alive) return;

      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }

      let moveDir = 0;
      if (input.isLeft()) moveDir -= 1;
      if (input.isRight()) moveDir += 1;

      this.vx = moveDir * this.speed;
      if (moveDir !== 0) {
        this.facing = moveDir;
      }

      // Aim angle toward mouse
      const cx = this.x + this.width / 2;
      const cy = this.y + this.height / 2 - 4;
      this.aimAngle = Math.atan2(input.mouse.y - cy, input.mouse.x - cx);
    }

    applyPhysics(platforms, bounds, input, dt) {
      if (!this.alive) return;

      if (input.isJumpPressed() && this.onGround) {
        this.vy = this.jumpForce;
        this.onGround = false;
        if (EmberGame.audio) {
          EmberGame.audio.playJump();
        }
      }

      this.vy = Math.min(this.vy + this.gravity * dt, 780);

      // Horizontal step
      this.x += this.vx * dt;
      if (this.x < 0) this.x = 0;
      if (this.x + this.width > bounds.width) {
        this.x = bounds.width - this.width;
      }

      for (const plat of platforms) {
        if (this._overlaps(plat)) {
          if (this.vx > 0) {
            this.x = plat.x - this.width;
          } else if (this.vx < 0) {
            this.x = plat.x + plat.w;
          }
        }
      }

      // Vertical step
      this.y += this.vy * dt;
      this.onGround = false;

      for (const plat of platforms) {
        if (this._overlaps(plat)) {
          if (this.vy > 0) {
            this.y = plat.y - this.height;
            this.vy = 0;
            this.onGround = true;
          } else if (this.vy < 0) {
            this.y = plat.y + plat.h;
            this.vy = 0;
          }
        }
      }

      // Falling off bottom of room
      if (this.y > bounds.height + 40) {
        this.health = 0;
        this.alive = false;
      }
    }

    takeDamage(amount, knockbackX = 0) {
      if (!this.alive || this.invulnTimer > 0) return false;
      this.health = Math.max(0, this.health - amount);
      this.invulnTimer = 1.1;
      this.vy = -240;
      if (knockbackX !== 0) {
        this.vx = knockbackX;
      }
      if (EmberGame.audio) {
        EmberGame.audio.playDamage();
      }
      if (this.health <= 0) {
        this.alive = false;
      }
      return true;
    }

    _overlaps(rect) {
      return (
        this.x < rect.x + rect.w &&
        this.x + this.width > rect.x &&
        this.y < rect.y + rect.h &&
        this.y + this.height > rect.y
      );
    }

    render(ctx) {
      if (!this.alive) return;

      ctx.save();
      if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
        ctx.globalAlpha = 0.45;
      }

      const x = this.x;
      const y = this.y;
      const w = this.width;
      const h = this.height;

      // Cloak / body
      ctx.fillStyle = "#2b303d";
      ctx.strokeStyle = "#5c6478";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 10, w - 4, h - 10, 5);
      ctx.fill();
      ctx.stroke();

      // Blacksmith apron accent
      ctx.fillStyle = "#4a2c22";
      ctx.fillRect(x + 6, y + 16, w - 12, h - 18);

      // Head / hood
      ctx.fillStyle = "#363c4c";
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 9, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing visor / eyes
      ctx.fillStyle = "#ffb347";
      const eyeX = this.facing >= 0 ? x + w / 2 + 2 : x + w / 2 - 6;
      ctx.fillRect(eyeX, y + 7, 5, 3);

      // Aiming arm & shutter disc
      const cx = x + w / 2;
      const cy = y + h / 2 - 2;
      const discX = cx + Math.cos(this.aimAngle) * 16;
      const discY = cy + Math.sin(this.aimAngle) * 16;

      ctx.strokeStyle = "#9aa3b2";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(discX, discY);
      ctx.stroke();

      ctx.fillStyle = "#cfd6e4";
      ctx.strokeStyle = "#ff6a1a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(discX, discY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  EmberGame.Player = Player;
})(window);
