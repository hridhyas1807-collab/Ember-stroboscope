(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) return;

    const engine = new EmberGame.GameEngine(canvas);
    EmberGame.engine = engine;
    engine.start();
  });
})(window);
