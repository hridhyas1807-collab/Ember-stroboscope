(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  class InputManager {
    constructor(canvas) {
      this.canvas = canvas;
      this.keys = new Set();
      this.justPressed = new Set();
      this.mouse = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        down: false,
        justClicked: false,
      };
      this.onPauseToggle = null;
      this.onRestart = null;

      this._bindEvents();
    }

    _bindEvents() {
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (
          code === "ArrowUp" ||
          code === "ArrowDown" ||
          code === "ArrowLeft" ||
          code === "ArrowRight" ||
          code === "Space"
        ) {
          e.preventDefault();
        }

        if (!this.keys.has(code)) {
          this.justPressed.add(code);
        }
        this.keys.add(code);

        if (code === "Escape" && this.onPauseToggle) {
          this.onPauseToggle();
        }
        if (code === "KeyR" && this.onRestart) {
          this.onRestart();
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });

      this.canvas.addEventListener("mousemove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        this.mouse.x = (e.clientX - rect.left) * scaleX;
        this.mouse.y = (e.clientY - rect.top) * scaleY;
      });

      this.canvas.addEventListener("mousedown", (e) => {
        if (e.button === 0) {
          this.mouse.down = true;
          this.mouse.justClicked = true;
        }
      });

      window.addEventListener("mouseup", (e) => {
        if (e.button === 0) {
          this.mouse.down = false;
        }
      });
    }

    isLeft() {
      return this.keys.has("KeyA") || this.keys.has("ArrowLeft");
    }

    isRight() {
      return this.keys.has("KeyD") || this.keys.has("ArrowRight");
    }

    isJumpPressed() {
      return (
        this.justPressed.has("KeyW") ||
        this.justPressed.has("ArrowUp") ||
        this.justPressed.has("Space")
      );
    }

    isFlashPressed() {
      return this.mouse.justClicked || this.justPressed.has("KeyF");
    }

    isInteractPressed() {
      return this.justPressed.has("KeyE");
    }

    endFrame() {
      this.justPressed.clear();
      this.mouse.justClicked = false;
    }
  }

  EmberGame.InputManager = InputManager;
})(window);
