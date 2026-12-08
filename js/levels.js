(function (global) {
  const EmberGame = (global.EmberGame = global.EmberGame || {});

  const LEVELS = [
    {
      id: 1,
      name: "The First Spark",
      difficulty: "Easy",
      description:
        "Learn movement, aim your shutter disc, flash both stroboscope nodes to freeze the gear, and cross to the exit.",
      tutorial:
        "Move: A/D or Arrows | Jump: W/Space | Aim: Mouse | Flash: Left Click or F — Activate N1 & N2 to freeze the gear!",
      spawn: { x: 65, y: 410 },
      water: { startY: 532, minY: 110, riseSpeed: 4 },
      platforms: [
        { x: 20, y: 460, w: 220, h: 24 },
        { x: 260, y: 400, w: 140, h: 20 },
        { x: 560, y: 350, w: 160, h: 20 },
        { x: 750, y: 290, w: 185, h: 24 },
      ],
      nodes: [
        { id: 1, x: 210, y: 355 },
        { id: 2, x: 380, y: 310 },
      ],
      gears: [
        {
          x: 480,
          y: 385,
          radius: 52,
          teeth: 10,
          angularSpeed: 2.3,
          safeGapAngle: -Math.PI / 2,
          freezeDuration: 6.0,
        },
      ],
      levers: [],
      hazards: [],
      exitDoor: { x: 865, y: 226, w: 42, h: 64 },
    },
  ];

  EmberGame.LEVELS = LEVELS;
})(window);
