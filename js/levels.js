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
    {
      id: 3,
      name: "The Final Ember",
      difficulty: "Hard",
      description:
        "Coordinate all three stroboscope nodes, freeze three fast gears, outrun rapidly rising water, and reach the final exit.",
      tutorial:
        "Activate N1, N2 & N3! Watch the 10s submerged lower lever and dodge all charcoal drafts.",
      spawn: { x: 42, y: 425 },
      water: { startY: 532, minY: 75, riseSpeed: 8.8 },
      platforms: [
        { x: 20, y: 475, w: 165, h: 24 },
        { x: 205, y: 415, w: 115, h: 18 },
        { x: 425, y: 365, w: 115, h: 18 },
        { x: 650, y: 325, w: 115, h: 18 },
        { x: 165, y: 270, w: 135, h: 18 },
        { x: 405, y: 225, w: 130, h: 18 },
        { x: 640, y: 180, w: 120, h: 18 },
        { x: 800, y: 135, w: 140, h: 22 },
      ],
      nodes: [
        { id: 1, x: 255, y: 345 },
        { id: 2, x: 470, y: 165 },
        { id: 3, x: 700, y: 125 },
      ],
      gears: [
        {
          x: 372,
          y: 400,
          radius: 44,
          teeth: 10,
          angularSpeed: 3.4,
          safeGapAngle: -Math.PI / 2,
          freezeDuration: 4.8,
        },
        {
          x: 595,
          y: 350,
          radius: 46,
          teeth: 12,
          angularSpeed: -3.7,
          safeGapAngle: -Math.PI / 2,
          freezeDuration: 4.8,
        },
        {
          x: 590,
          y: 205,
          radius: 44,
          teeth: 10,
          angularSpeed: 4.0,
          safeGapAngle: -Math.PI / 2,
          freezeDuration: 4.8,
        },
      ],
      levers: [
        { x: 130, y: 461, isLower: true, label: "LOWER LEVER" },
        { x: 230, y: 256, isLower: false, label: "UPPER LEVER" },
      ],
      hazards: [
        { x: 215, y: 394, width: 44, height: 15, axis: "x", minPos: 205, maxPos: 320, speed: 105 },
        { x: 430, y: 344, width: 44, height: 15, axis: "x", minPos: 425, maxPos: 540, speed: 120 },
        { x: 355, y: 200, width: 16, height: 42, axis: "y", minPos: 165, maxPos: 295, speed: 95 },
      ],
      exitDoor: { x: 875, y: 71, w: 42, h: 64 },
    },
  ];

  EmberGame.LEVELS = LEVELS;
})(window);
