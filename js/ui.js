(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  class UIManager {
    constructor(engine) {
      this.engine = engine;
      this.overlayRoot = document.getElementById("overlay-root");
      this.hudLevel = document.getElementById("hud-level");
      this.hudTimer = document.getElementById("hud-timer");
      this.hudWaterFill = document.getElementById("hud-water-fill");
      this.hudWaterPct = document.getElementById("hud-water-pct");
      this.hudNodes = document.getElementById("hud-nodes");
      this.hudGears = document.getElementById("hud-gears");
      this.hudFlashFill = document.getElementById("hud-flash-fill");
      this.hudHealth = document.getElementById("hud-health");

      this._bindHudButtons();
    }

    _bindHudButtons() {
      const btnPause = document.getElementById("btn-pause");
      const btnRestart = document.getElementById("btn-restart");
      const btnMute = document.getElementById("btn-mute");

      if (btnPause) {
        btnPause.addEventListener("click", () => this.engine.togglePause());
      }
      if (btnRestart) {
        btnRestart.addEventListener("click", () => {
          if (
            this.engine.state === EmberGame.STATES.PLAYING ||
            this.engine.state === EmberGame.STATES.PAUSED ||
            this.engine.state === EmberGame.STATES.GAME_OVER
          ) {
            this.engine.restartLevel();
          }
        });
      }
      if (btnMute) {
        btnMute.addEventListener("click", () => {
          if (EmberGame.audio) {
            const muted = EmberGame.audio.toggleMute();
            btnMute.textContent = muted ? "🔇" : "🔊";
          }
        });
      }
    }

    formatTime(seconds) {
      const s = Math.floor(seconds);
      const mins = String(Math.floor(s / 60)).padStart(2, "0");
      const secs = String(s % 60).padStart(2, "0");
      return `${mins}:${secs}`;
    }

    updateHUD() {
      const eng = this.engine;
      if (eng.level && this.hudLevel) {
        this.hudLevel.textContent = `${eng.level.id} - ${eng.level.name}`;
      }
      if (this.hudTimer) {
        this.hudTimer.textContent = this.formatTime(eng.elapsedTime || 0);
      }
      if (eng.water && this.hudWaterFill && this.hudWaterPct) {
        const pct = eng.water.getPercent();
        this.hudWaterFill.style.width = `${pct}%`;
        this.hudWaterPct.textContent = `${pct}%`;
      }
      if (eng.stroboscope && this.hudNodes && this.hudFlashFill) {
        const active = eng.stroboscope.getActiveCount();
        const total = eng.stroboscope.nodes.length;
        this.hudNodes.textContent = `${active} / ${total}`;
        this.hudFlashFill.style.width = `${Math.round(
          eng.stroboscope.getCooldownRatio() * 100
        )}%`;
      }
      if (this.hudGears) {
        const anyFrozen = eng.gears.some((g) => g.frozen);
        this.hudGears.textContent = anyFrozen ? "FROZEN" : "SPINNING";
        this.hudGears.className = `hud-value ${
          anyFrozen ? "status-frozen" : "status-spinning"
        }`;
      }
      if (eng.player && this.hudHealth) {
        this.hudHealth.textContent = `${Math.max(0, eng.player.health)}%`;
      }
    }

    showOverlay(html) {
      if (!this.overlayRoot) return;
      this.overlayRoot.innerHTML = `<div class="overlay-card">${html}</div>`;
      this.overlayRoot.classList.add("active");
    }

    hideOverlay() {
      if (!this.overlayRoot) return;
      this.overlayRoot.innerHTML = "";
      this.overlayRoot.classList.remove("active");
    }

    _controlsHtml() {
      return `
        <div class="controls-panel">
          <h3>Controls</h3>
          <div class="controls-grid">
            <div class="control-row"><span>Move Left / Right</span><span class="control-key">A / D or ← / →</span></div>
            <div class="control-row"><span>Jump</span><span class="control-key">W / ↑ / Space</span></div>
            <div class="control-row"><span>Aim Shutter Disc</span><span class="control-key">Mouse</span></div>
            <div class="control-row"><span>Flash Shutter Disc</span><span class="control-key">Left Click / F</span></div>
            <div class="control-row"><span>Activate Lever</span><span class="control-key">E</span></div>
            <div class="control-row"><span>Pause / Restart</span><span class="control-key">ESC / R</span></div>
          </div>
        </div>
      `;
    }

    showMainMenu() {
      this.engine.state = EmberGame.STATES.MENU;
      this.showOverlay(`
        <h1 class="overlay-title">G0673: Ember Stroboscope</h1>
        <p class="overlay-subtitle">
          Trapped inside rising-water blacksmith bellows chambers, flash your shutter disc at stroboscope nodes to freeze spinning gears at safe boarding gaps and reach the exit.
        </p>
        <div class="btn-row">
          <button id="menu-play" class="btn-primary">Play Level 1</button>
          <button id="menu-levels" class="btn-secondary">Select Level</button>
        </div>
        ${this._controlsHtml()}
      `);

      document.getElementById("menu-play").addEventListener("click", () => {
        this.engine.loadLevel(0);
      });
      document.getElementById("menu-levels").addEventListener("click", () => {
        this.showLevelSelect();
      });
    }

    showLevelSelect() {
      this.engine.state = EmberGame.STATES.LEVEL_SELECT;
      const levels = EmberGame.LEVELS || [];
      const cards = levels
        .map((lvl, idx) => {
          const unlocked = this.engine.isLevelUnlocked(idx);
          return `
            <div class="level-card ${unlocked ? "" : "locked"}">
              <span class="level-badge">Level ${lvl.id} • ${lvl.difficulty}</span>
              <h4>${lvl.name}</h4>
              <p class="level-desc">${lvl.description}</p>
              <button
                class="${unlocked ? "btn-primary" : "btn-secondary"} level-start-btn"
                data-index="${idx}"
                ${unlocked ? "" : "disabled"}
              >
                ${unlocked ? "Enter Chamber" : "Locked"}
              </button>
            </div>
          `;
        })
        .join("");

      this.showOverlay(`
        <h2 class="overlay-title">Select Chamber</h2>
        <div class="level-grid">${cards}</div>
        <div class="btn-row">
          <button id="levels-back" class="btn-secondary">Back to Menu</button>
        </div>
      `);

      document.querySelectorAll(".level-start-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.getAttribute("data-index"), 10);
          this.engine.loadLevel(idx);
        });
      });

      document.getElementById("levels-back").addEventListener("click", () => {
        this.showMainMenu();
      });
    }

    showPause() {
      this.showOverlay(`
        <h2 class="overlay-title">Paused</h2>
        <p class="overlay-subtitle">The bellows chamber is held in stasis.</p>
        ${this._controlsHtml()}
        <div class="btn-row">
          <button id="pause-resume" class="btn-primary">Resume</button>
          <button id="pause-restart" class="btn-secondary">Restart Level</button>
          <button id="pause-menu" class="btn-secondary">Main Menu</button>
        </div>
      `);

      document.getElementById("pause-resume").addEventListener("click", () => {
        this.engine.togglePause();
      });
      document.getElementById("pause-restart").addEventListener("click", () => {
        this.engine.restartLevel();
      });
      document.getElementById("pause-menu").addEventListener("click", () => {
        this.showMainMenu();
      });
    }

    showLevelComplete(level, time) {
      this.showOverlay(`
        <h2 class="overlay-title">Chamber Cleared!</h2>
        <p class="overlay-subtitle">
          Level ${level.id}: <strong>${level.name}</strong> completed in <strong>${this.formatTime(
        time
      )}</strong>.
        </p>
        <div class="btn-row">
          <button id="win-next" class="btn-primary">Next Chamber</button>
          <button id="win-replay" class="btn-secondary">Replay</button>
          <button id="win-menu" class="btn-secondary">Main Menu</button>
        </div>
      `);

      document.getElementById("win-next").addEventListener("click", () => {
        this.engine.loadLevel(this.engine.currentLevelIndex + 1);
      });
      document.getElementById("win-replay").addEventListener("click", () => {
        this.engine.restartLevel();
      });
      document.getElementById("win-menu").addEventListener("click", () => {
        this.showMainMenu();
      });
    }

    showGameOver(reason) {
      this.showOverlay(`
        <h2 class="overlay-title" style="color: #e63946;">Chamber Lost</h2>
        <p class="overlay-subtitle">${reason}</p>
        <div class="btn-row">
          <button id="go-retry" class="btn-primary">Retry Level (R)</button>
          <button id="go-levels" class="btn-secondary">Select Level</button>
          <button id="go-menu" class="btn-secondary">Main Menu</button>
        </div>
      `);

      document.getElementById("go-retry").addEventListener("click", () => {
        this.engine.restartLevel();
      });
      document.getElementById("go-levels").addEventListener("click", () => {
        this.showLevelSelect();
      });
      document.getElementById("go-menu").addEventListener("click", () => {
        this.showMainMenu();
      });
    }

    showVictory(time) {
      this.showOverlay(`
        <h2 class="overlay-title">Final Victory!</h2>
        <p class="overlay-subtitle">
          You mastered all three Ember Stroboscope chambers and escaped the rising inferno!
          <br />Final Chamber Time: <strong>${this.formatTime(time)}</strong>
        </p>
        <div class="btn-row">
          <button id="vic-replay" class="btn-primary">Play Again</button>
          <button id="vic-menu" class="btn-secondary">Main Menu</button>
        </div>
      `);

      document.getElementById("vic-replay").addEventListener("click", () => {
        this.engine.loadLevel(0);
      });
      document.getElementById("vic-menu").addEventListener("click", () => {
        this.showMainMenu();
      });
    }
  }

  EmberGame.UIManager = UIManager;
})(window);
