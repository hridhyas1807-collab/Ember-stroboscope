(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) return;

    const engine = new EmberGame.GameEngine(canvas);
    const input = new EmberGame.InputManager(canvas);
    const ui = new EmberGame.UIManager(engine);

    engine.input = input;
    EmberGame.engine = engine;
    EmberGame.ui = ui;

    input.onPauseToggle = () => {
      if (
        engine.state === EmberGame.STATES.PLAYING ||
        engine.state === EmberGame.STATES.PAUSED
      ) {
        engine.togglePause();
      }
    };

    input.onRestart = () => {
      if (
        engine.state === EmberGame.STATES.PLAYING ||
        engine.state === EmberGame.STATES.PAUSED ||
        engine.state === EmberGame.STATES.GAME_OVER
      ) {
        engine.restartLevel();
      }
    };

    ui.showMainMenu();
    engine.start();
  });
})(window);
