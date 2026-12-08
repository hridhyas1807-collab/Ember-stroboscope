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
      this.gameOverReason = "";
      this.unlockedLevel = this.loadProgress();
      this.input = null;
      this.particles = EmberGame.ParticleSystem ? new EmberGame.ParticleSystem() : null;
    }

    togglePause() {
      if (this.state === STATES.PLAYING) {
        this.state = STATES.PAUSED;
        if (EmberGame.ui) EmberGame.ui.showPause();
      } else if (this.state === STATES.PAUSED) {
        this.state = STATES.PLAYING;
        if (EmberGame.ui) EmberGame.ui.hideOverlay();
      }
    }

    loadProgress() {
      try {
        const saved = localStorage.getItem("ember_stroboscope_unlocked");
        const val = saved ? parseInt(saved, 10) : 1;
        return Number.isFinite(val) && val >= 1 ? Math.min(3, val) : 1;
      } catch (e) {
        return 1;
      }
    }

    saveProgress(levelNum) {
      this.unlockedLevel = Math.max(this.unlockedLevel, Math.min(3, levelNum));
      try {
        localStorage.setItem("ember_stroboscope_unlocked", String(this.unlockedLevel));
      } catch (e) {
        // Ignore storage errors in restricted contexts
      }
    }

    isLevelUnlocked(index) {
      return index + 1 <= this.unlockedLevel;
    }

    loadLevel(index) {
      const levels = EmberGame.LEVELS || [];
      if (index < 0 || index >= levels.length) return;
      if (!this.isLevelUnlocked(index)) return;

      const lvl = levels[index];
      this.currentLevelIndex = index;
      this.level = lvl;
      this.elapsedTime = 0;
      this.cameraShake = 0;
      this.tutorialText = lvl.tutorial || "";

      this.player = new EmberGame.Player(lvl.spawn.x, lvl.spawn.y);
      this.stroboscope = new EmberGame.StroboscopeSystem(lvl.nodes || []);
      this.gears = (lvl.gears || []).map((g) => new EmberGame.Gear(g));
      this.water = new EmberGame.WaterSystem({
        roomHeight: this.height,
        startY: lvl.water.startY,
        minY: lvl.water.minY,
        riseSpeed: lvl.water.riseSpeed,
      });
      this.levers = (lvl.levers || []).map((l) => new EmberGame.ControlLever(l));
      this.hazards = (lvl.hazards || []).map((h) => new EmberGame.CharcoalDraft(h));
      this.exitDoor = lvl.exitDoor ? { ...lvl.exitDoor } : null;

      this.state = STATES.PLAYING;
      if (EmberGame.ui) {
        EmberGame.ui.hideOverlay();
        EmberGame.ui.updateHUD();
      }
    }

    completeLevel() {
      if (this.state !== STATES.PLAYING) return;
      if (EmberGame.audio) {
        EmberGame.audio.playLevelComplete();
      }
      const nextNum = this.currentLevelIndex + 2;
      if (nextNum <= 3) {
        this.saveProgress(nextNum);
        this.state = STATES.LEVEL_COMPLETE;
        if (EmberGame.ui) {
          EmberGame.ui.showLevelComplete(this.level, this.elapsedTime);
        }
      } else {
        this.state = STATES.VICTORY;
        if (EmberGame.ui) {
          EmberGame.ui.showVictory(this.elapsedTime);
        }
      }
    }

    triggerGameOver(reason) {
      if (this.state !== STATES.PLAYING) return;
      this.gameOverReason = reason || "You succumbed to the blacksmith's chamber.";
      this.state = STATES.GAME_OVER;
      if (EmberGame.ui) {
        EmberGame.ui.showGameOver(this.gameOverReason);
      }
    }

    restartLevel() {
      this.loadLevel(this.currentLevelIndex);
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

      if (this.particles) {
        this.particles.update(dt, this.width, this.height);
      }

      if (this.player && this.input) {
        this.player.updateMovement(this.input, dt);

        if (this.input.isFlashPressed() && this.stroboscope) {
          const res = this.stroboscope.triggerFlash(this.player);
          if (res.newlyActivated > 0 && this.stroboscope.allActive()) {
            for (const g of this.gears) {
              g.freeze();
            }
            if (EmberGame.audio) EmberGame.audio.playFreeze();
          }
        }

        if (this.input.isInteractPressed()) {
          for (const lever of this.levers) {
            if (lever.canActivate(this.player)) {
              lever.activated = true;
              for (const g of this.gears) {
                g.freeze();
              }
              if (EmberGame.audio) EmberGame.audio.playFreeze();
            }
          }
        }

        const activePlatforms = [...(this.level.platforms || [])];
        for (const g of this.gears) {
          const safeRect = g.getSafePlatformRect();
          if (safeRect) activePlatforms.push(safeRect);
        }

        this.player.applyPhysics(
          activePlatforms,
          { width: this.width, height: this.height },
          this.input,
          dt
        );
      }

      if (this.stroboscope) {
        this.stroboscope.update(dt);
      }

      for (const g of this.gears) {
        g.update(dt);
        if (g.checkPlayerCollision(this.player)) {
          if (this.player.takeDamage(35, this.player.x < g.x ? -180 : 180)) {
            this.cameraShake = 8;
          }
        }
      }

      if (this.water) {
        this.water.update(dt);
        if (this.water.isPlayerSubmerged(this.player)) {
          this.player.health = 0;
          this.player.alive = false;
          this.triggerGameOver("Submerged by rising water.");
        }
      }

      for (const lever of this.levers) {
        lever.update(this.water, this.elapsedTime);
      }

      for (const h of this.hazards) {
        h.update(dt);
        if (h.checkPlayerCollision(this.player)) {
          if (this.player.takeDamage(h.damage, this.player.facing * -160)) {
            this.cameraShake = 7;
          }
        }
      }

      if (this.player && !this.player.alive && this.state === STATES.PLAYING) {
        this.triggerGameOver("You fell in the blacksmith's chamber.");
      }

      // Check exit door
      if (
        this.exitDoor &&
        this.player &&
        this.player.alive &&
        this.stroboscope &&
        this.stroboscope.allActive()
      ) {
        const d = this.exitDoor;
        if (
          this.player.x < d.x + d.w &&
          this.player.x + this.player.width > d.x &&
          this.player.y < d.y + d.h &&
          this.player.y + this.player.height > d.y
        ) {
          this.completeLevel();
        }
      }

      if (EmberGame.ui) {
        EmberGame.ui.updateHUD();
      }
      if (this.input) {
        this.input.endFrame();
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
      grad.addColorStop(0, "#141016");
      grad.addColorStop(0.6, "#100e13");
      grad.addColorStop(1, "#090a0e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);

      this._renderBackground(ctx);
      this._renderPlatforms(ctx);
      this._renderExitDoor(ctx);

      for (const lever of this.levers) {
        lever.render(ctx);
      }
      for (const g of this.gears) {
        g.render(ctx);
      }
      if (this.stroboscope) {
        this.stroboscope.render(ctx, this.player);
      }
      for (const h of this.hazards) {
        h.render(ctx);
      }
      if (this.player) {
        this.player.render(ctx);
      }
      if (this.particles) {
        this.particles.render(ctx);
      }
      if (this.water) {
        this.water.render(ctx, this.width);
      }

      if (this.tutorialText && this.state === STATES.PLAYING) {
        ctx.fillStyle = "rgba(15, 17, 24, 0.78)";
        ctx.fillRect(16, 18, this.width - 32, 28);
        ctx.fillStyle = "#ffb347";
        ctx.font = "600 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(this.tutorialText, this.width / 2, 36);
      }

      ctx.restore();
    }

    _renderBackground(ctx) {
      const t = performance.now() * 0.002;
      // Furnace arches
      const archPositions = [140, 480, 820];
      for (let i = 0; i < archPositions.length; i++) {
        const ax = archPositions[i];
        const pulse = 0.55 + Math.sin(t + i * 1.7) * 0.15;

        const glow = ctx.createRadialGradient(ax, 330, 10, ax, 330, 130);
        glow.addColorStop(0, `rgba(255, 110, 28, ${pulse * 0.35})`);
        glow.addColorStop(1, "rgba(255, 60, 10, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(ax - 130, 180, 260, 260);

        // Archway frame
        ctx.strokeStyle = "#262933";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(ax, 300, 56, Math.PI, 0);
        ctx.lineTo(ax + 56, 460);
        ctx.moveTo(ax - 56, 300);
        ctx.lineTo(ax - 56, 460);
        ctx.stroke();

        // Inner furnace grate
        ctx.fillStyle = `rgba(255, 95, 25, ${pulse * 0.25})`;
        ctx.fillRect(ax - 44, 300, 88, 130);
      }

      // Iron beams
      ctx.fillStyle = "#1a1c24";
      ctx.fillRect(0, 0, this.width, 16);
      for (let x = 80; x < this.width; x += 180) {
        ctx.fillRect(x, 0, 10, this.height);
      }
    }

    _renderPlatforms(ctx) {
      if (!this.level || !this.level.platforms) return;
      for (const p of this.level.platforms) {
        const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
        grad.addColorStop(0, "#3a4050");
        grad.addColorStop(1, "#222631");
        ctx.fillStyle = grad;
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.strokeStyle = "#5b6478";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);

        // Rivets
        ctx.fillStyle = "#768096";
        for (let rx = p.x + 10; rx < p.x + p.w - 6; rx += 24) {
          ctx.beginPath();
          ctx.arc(rx, p.y + 6, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    _renderExitDoor(ctx) {
      if (!this.exitDoor) return;
      const d = this.exitDoor;
      const allNodesActive = this.stroboscope ? this.stroboscope.allActive() : true;

      ctx.save();
      ctx.fillStyle = allNodesActive ? "#1c3b2a" : "#252833";
      ctx.strokeStyle = allNodesActive ? "#4ade80" : "#555c6e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(d.x, d.y, d.w, d.h, [14, 14, 2, 2]);
      ctx.fill();
      ctx.stroke();

      if (allNodesActive) {
        const glow = ctx.createRadialGradient(
          d.x + d.w / 2,
          d.y + d.h / 2,
          4,
          d.x + d.w / 2,
          d.y + d.h / 2,
          48
        );
        glow.addColorStop(0, "rgba(74, 222, 128, 0.45)");
        glow.addColorStop(1, "rgba(74, 222, 128, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(d.x - 24, d.y - 24, d.w + 48, d.h + 48);
      }

      ctx.fillStyle = allNodesActive ? "#86efac" : "#8b93a5";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(allNodesActive ? "EXIT" : "LOCKED", d.x + d.w / 2, d.y - 8);
      ctx.restore();
    }
  }

  EmberGame.STATES = STATES;
  EmberGame.GameEngine = GameEngine;
})(window);
