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
    {
      id: 2,
      name: "Rising Inferno",
      difficulty: "Medium",
      description:
        "Activate both stroboscope nodes, dodge moving charcoal drafts, and use upper levers when lower levers submerge.",
      tutorial:
        "Lower levers submerge every 10s! Use [E] on the upper lever if needed, and watch out for charcoal drafts.",
      spawn: { x: 45, y: 420 },
      water: { startY: 532, minY: 95, riseSpeed: 6.5 },
      platforms: [
        { x: 20, y: 470, w: 180, h: 24 },
        { x: 220, y: 410, w: 120, h: 18 },
        { x: 450, y: 360, w: 130, h: 18 },
        { x: 690, y: 300, w: 130, h: 18 },
        { x: 210, y: 260, w: 160, h: 18 },
        { x: 420, y: 210, w: 150, h: 18 },
        { x: 740, y: 190, w: 195, h: 22 },
      ],
      nodes: [
        { id: 1, x: 270, y: 335 },
        { id: 2, x: 510, y: 155 },
      ],
      gears: [
        {
          x: 395,
          y: 395,
          radius: 48,
          teeth: 10,
          angularSpeed: 2.9,
          safeGapAngle: -Math.PI / 2,
          freezeDuration: 5.5,
        },
        {
          x: 645,
          y: 235,
          radius: 50,
          teeth: 12,
          angularSpeed: -3.2,
          safeGapAngle: -Math.PI / 2,
          freezeDuration: 5.5,
        },
      ],
      levers: [
        { x: 150, y: 456, isLower: true, label: "LOWER LEVER" },
        { x: 290, y: 246, isLower: false, label: "UPPER LEVER" },
      ],
      hazards: [
        { x: 240, y: 388, width: 46, height: 16, axis: "x", minPos: 220, maxPos: 340, speed: 85 },
        { x: 440, y: 188, width: 46, height: 16, axis: "x", minPos: 420, maxPos: 570, speed: 105 },
      ],
      exitDoor: { x: 870, y: 126, w: 42, h: 64 },
    },
  ];

  EmberGame.LEVELS = LEVELS;
})(window);
