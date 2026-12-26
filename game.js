"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const levelNumber = document.getElementById("level-number");
const screenMessage = document.getElementById("screen-message");
const startButton = document.getElementById("start-button");

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

// Level data is isolated here so each of the five planned levels can be added
// without changing the game loop or entity behavior.
const LEVELS = [
  {
    name: "The First Crossing",
    objective: "Collect 3 fireflies and reach the shrine.",
    requiredFireflies: 3,
    playerStart: { x: 82, y: 270 },
    shrine: { x: 856, y: 270, radius: 38 },
    fireflies: [
      { x: 265, y: 140 },
      { x: 498, y: 414 },
      { x: 689, y: 167 }
    ],
    enemies: [
      { x: 390, y: 256, radius: 19, patrolX: 310, patrolY: 256, speed: 68 },
      { x: 635, y: 390, radius: 19, patrolX: 635, patrolY: 330, speed: 54 }
    ],
    grass: [
      { x: 215, y: 90, width: 120, height: 110 },
      { x: 485, y: 90, width: 35, height: 130 },
      { x: 580, y: 90, width: 30, height: 130 },
      { x: 215, y: 345, width: 130, height: 95 },
      { x: 485, y: 350, width: 35, height: 110 },
      { x: 580, y: 350, width: 30, height: 110 }
    ],
    safeZones: [
      { x: 82, y: 270, radius: 58, label: "START SAFE ZONE" },
      { x: 856, y: 270, radius: 58, label: "SHRINE SAFE ZONE" }
    ],
    paths: [
      { x: 40, y: 245, width: 880, height: 50 },
      { x: 255, y: 130, width: 50, height: 330 },
      { x: 520, y: 80, width: 50, height: 380 },
      { x: 520, y: 150, width: 300, height: 50 },
      { x: 760, y: 150, width: 50, height: 180 }
    ],
    water: [
      { x: 0, y: 75, width: 200, height: 150, kind: "water" },
      { x: 350, y: 75, width: 120, height: 125, kind: "water" },
      { x: 620, y: 75, width: 260, height: 130, kind: "water" },
      { x: 0, y: 320, width: 200, height: 125, kind: "water" },
      { x: 360, y: 340, width: 120, height: 110, kind: "water" },
      { x: 620, y: 320, width: 260, height: 125, kind: "water" }
    ],
    rocks: [
      { x: 190, y: 225, radius: 22, kind: "rock" },
      { x: 325, y: 385, radius: 22, kind: "rock" },
      { x: 460, y: 225, radius: 24, kind: "rock" },
      { x: 580, y: 430, radius: 22, kind: "rock" },
      { x: 815, y: 220, radius: 20, kind: "rock" }
    ]
  },
  {
    name: "Mire of Whispers",
    objective: "Activate both switches to open the blocked paths and reach the exit.",
    requiredFireflies: 0,
    playerStart: { x: 70, y: 270 },
    exit: { x: 890, y: 270, radius: 32 },
    timeLimit: 75,
    resourceLimit: 3,
    fireflies: [],
    enemies: [],
    resources: [
      { type: "energy", x: 185, y: 270 },
      { type: "stamina", x: 540, y: 270 },
      { type: "energy", x: 765, y: 270 },
      { type: "stamina", x: 835, y: 270 }
    ],
    grass: [
      { x: 75, y: 90, width: 80, height: 120 },
      { x: 355, y: 90, width: 80, height: 120 },
      { x: 650, y: 90, width: 80, height: 120 },
      { x: 75, y: 350, width: 80, height: 120 },
      { x: 355, y: 350, width: 80, height: 120 },
      { x: 650, y: 350, width: 80, height: 120 }
    ],
    safeZones: [
      { x: 70, y: 270, radius: 48, label: "START SAFE ZONE" },
      { x: 890, y: 270, radius: 48, label: "EXIT SAFE ZONE" }
    ],
    paths: [
      { x: 30, y: 245, width: 900, height: 50 },
      { x: 285, y: 245, width: 50, height: 140 },
      { x: 545, y: 155, width: 50, height: 140 },
      { x: 545, y: 155, width: 230, height: 50 }
    ],
    switches: [
      { type: "pressure", x: 340, y: 270, radius: 20, target: "gate-a" },
      { type: "lever", x: 630, y: 270, radius: 24, target: "gate-b" }
    ],
    blockedPaths: [
      { x: 400, y: 245, width: 50, height: 50, kind: "blocked", switchId: "gate-a" },
      { x: 680, y: 245, width: 50, height: 50, kind: "blocked", switchId: "gate-b" }
    ],
    water: [],
    rocks: [],
    mud: [
      { x: 115, y: 160, width: 130, height: 62 },
      { x: 350, y: 340, width: 160, height: 66 },
      { x: 670, y: 160, width: 150, height: 62 },
      { x: 735, y: 345, width: 130, height: 68 }
    ],
    dangerousZones: [
      { x: 180, y: 70, width: 145, height: 150, kind: "danger" },
      { x: 180, y: 335, width: 145, height: 145, kind: "danger" },
      { x: 445, y: 70, width: 145, height: 150, kind: "danger" },
      { x: 445, y: 335, width: 145, height: 145, kind: "danger" },
      { x: 710, y: 70, width: 145, height: 150, kind: "danger" },
      { x: 710, y: 335, width: 145, height: 145, kind: "danger" }
    ],
    tip: "TIP: Collect supplies for stamina. Step on the plate, then press E near the lever."
  },
  {
    name: "Cypress Hollow",
    objective: "Collect 3 fireflies and navigate the fog to the exit.",
    requiredFireflies: 3,
    playerStart: { x: 60, y: 270 },
    exit: { x: 890, y: 320, radius: 34 },
    fireflies: [
      { x: 200, y: 270 },
      { x: 500, y: 310 },
      { x: 780, y: 320 }
    ],
    enemies: [],
    resources: [],
    safeZones: [
      { x: 60, y: 270, radius: 42, label: "START SAFE ZONE" },
      { x: 890, y: 320, radius: 42, label: "EXIT SAFE ZONE" }
    ],
    paths: [
      { x: 30, y: 255, width: 180, height: 30 },
      { x: 180, y: 155, width: 30, height: 130 },
      { x: 180, y: 155, width: 295, height: 30 },
      { x: 445, y: 155, width: 30, height: 170 },
      { x: 445, y: 295, width: 175, height: 30 },
      { x: 590, y: 205, width: 30, height: 120 },
      { x: 590, y: 205, width: 180, height: 30 },
      { x: 740, y: 205, width: 30, height: 130 },
      { x: 740, y: 305, width: 180, height: 30 }
    ],
    water: [
      { x: 0, y: 70, width: 155, height: 155, kind: "water", deep: true },
      { x: 235, y: 70, width: 185, height: 155, kind: "water", deep: true },
      { x: 500, y: 70, width: 175, height: 155, kind: "water", deep: true },
      { x: 795, y: 70, width: 165, height: 155, kind: "water", deep: true },
      { x: 0, y: 345, width: 155, height: 155, kind: "water", deep: true },
      { x: 235, y: 345, width: 185, height: 155, kind: "water", deep: true },
      { x: 500, y: 345, width: 175, height: 155, kind: "water", deep: true },
      { x: 795, y: 345, width: 165, height: 155, kind: "water", deep: true }
    ],
    rocks: [
      { x: 155, y: 225, radius: 26, kind: "rock" },
      { x: 225, y: 205, radius: 22, kind: "rock" },
      { x: 420, y: 245, radius: 24, kind: "rock" },
      { x: 510, y: 235, radius: 28, kind: "rock" },
      { x: 670, y: 255, radius: 24, kind: "rock" },
      { x: 815, y: 235, radius: 26, kind: "rock" }
    ],
    grass: [
      { x: 155, y: 70, width: 80, height: 155 },
      { x: 420, y: 70, width: 80, height: 155 },
      { x: 675, y: 70, width: 120, height: 155 },
      { x: 155, y: 345, width: 80, height: 155 },
      { x: 420, y: 345, width: 80, height: 155 },
      { x: 675, y: 345, width: 120, height: 155 }
    ],
    thickGrass: [
      { x: 25, y: 235, width: 125, height: 70 },
      { x: 305, y: 205, width: 115, height: 80 },
      { x: 480, y: 235, width: 90, height: 75 },
      { x: 620, y: 250, width: 95, height: 75 }
    ],
    mud: [],
    dangerousZones: [],
    switches: [],
    blockedPaths: [],
    fog: {
      opacity: 0.42,
      patches: [
        { x: 140, y: 110, radius: 90 },
        { x: 365, y: 250, radius: 115 },
        { x: 620, y: 95, radius: 105 },
        { x: 820, y: 365, radius: 100 }
      ]
    },
    tip: "TIP: Follow the narrow wooden route. Thick grass slows you; fog hides the terrain."
  },
  { name: "The Sunken Ruins", objective: "Coming soon", requiredFireflies: 6 },
  { name: "Heart of the Swamp", objective: "Coming soon", requiredFireflies: 7 }
];

class Input {
  constructor() {
    this.keys = new Set();
    this.pressedKeys = new Set();
    window.addEventListener("keydown", (event) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
        event.preventDefault();
      }
      const key = event.key.toLowerCase();
      if (!this.keys.has(key)) this.pressedKeys.add(key);
      this.keys.add(key);
    });
    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
  }

  isDown(...keys) {
    return keys.some((key) => this.keys.has(key));
  }

  isPressed(key) {
    const pressed = this.pressedKeys.has(key);
    this.pressedKeys.delete(key);
    return pressed;
  }
}

class Player {
  constructor(config) {
    this.radius = 15;
    this.speed = 188;
    this.runSpeed = 300;
    this.maxStamina = 100;
    this.stamina = this.maxStamina;
    this.staminaDrain = 28;
    this.staminaRecovery = 18;
    this.exhausted = false;
    this.isRunning = false;
    this.acceleration = 880;
    this.friction = 1050;
    this.velocityX = 0;
    this.velocityY = 0;
    this.facing = "down";
    this.animationTime = 0;
    this.reset(config.playerStart);
  }

  reset(start) {
    this.x = start.x;
    this.y = start.y;
    this.velocityX = 0;
    this.velocityY = 0;
    this.stamina = this.maxStamina;
    this.exhausted = false;
    this.isRunning = false;
  }

  update(deltaTime, input, obstacles, paths, mud, activeSwitches, thickGrass) {
    let dx = 0;
    let dy = 0;
    if (input.isDown("arrowleft", "a")) dx -= 1;
    if (input.isDown("arrowright", "d")) dx += 1;
    if (input.isDown("arrowup", "w")) dy -= 1;
    if (input.isDown("arrowdown", "s")) dy += 1;

    if (dx && dy) {
      const diagonalScale = Math.SQRT1_2;
      dx *= diagonalScale;
      dy *= diagonalScale;
    }

    const isMoving = dx !== 0 || dy !== 0;
    const wantsToRun = input.isDown("shift");
    this.isRunning = isMoving && wantsToRun && !this.exhausted && this.stamina > 0;

    if (this.isRunning) {
      this.stamina = Math.max(0, this.stamina - this.staminaDrain * deltaTime);
      if (this.stamina === 0) this.exhausted = true;
    } else if (!isMoving) {
      this.stamina = Math.min(this.maxStamina, this.stamina + this.staminaRecovery * deltaTime);
      if (this.stamina === this.maxStamina) this.exhausted = false;
    }

    const inMud = mud.some((area) =>
      this.x > area.x &&
      this.x < area.x + area.width &&
      this.y > area.y &&
      this.y < area.y + area.height
    );
    const inThickGrass = thickGrass.some((area) =>
      this.x > area.x &&
      this.x < area.x + area.width &&
      this.y > area.y &&
      this.y < area.y + area.height
    );
    const terrainMultiplier = inMud ? 0.55 : inThickGrass ? 0.48 : 1;
    const movementSpeed = (this.isRunning ? this.runSpeed : this.speed) * terrainMultiplier;
    const targetX = dx * movementSpeed;
    const targetY = dy * movementSpeed;
    const acceleration = dx || dy ? this.acceleration : this.friction;
    this.velocityX = this.approach(this.velocityX, targetX, acceleration * deltaTime);
    this.velocityY = this.approach(this.velocityY, targetY, acceleration * deltaTime);

    if (Math.abs(dx) > Math.abs(dy)) {
      this.facing = dx < 0 ? "left" : "right";
    } else if (dy !== 0) {
      this.facing = dy < 0 ? "up" : "down";
    }

    if (isMoving) this.animationTime += deltaTime;

    const nextX = this.x + this.velocityX * deltaTime;
    const nextY = this.y + this.velocityY * deltaTime;
    if (!this.collides(nextX, this.y, obstacles, paths, activeSwitches)) this.x = nextX;
    else this.velocityX = 0;
    if (!this.collides(this.x, nextY, obstacles, paths, activeSwitches)) this.y = nextY;
    else this.velocityY = 0;

    this.x = Math.max(this.radius, Math.min(GAME_WIDTH - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(GAME_HEIGHT - this.radius, this.y));
  }

  approach(current, target, change) {
    if (current < target) return Math.min(current + change, target);
    if (current > target) return Math.max(current - change, target);
    return target;
  }

  collides(x, y, obstacles, paths, activeSwitches) {
    const onPath = paths.some((path) =>
      x > path.x &&
      x < path.x + path.width &&
      y > path.y &&
      y < path.y + path.height
    );

    return obstacles.some((obstacle) => {
      if ((obstacle.kind === "water" || obstacle.kind === "danger") && onPath) return false;
      if (obstacle.kind === "blocked" && activeSwitches.has(obstacle.switchId)) return false;
      if (obstacle.kind === "rock") {
        return Math.hypot(x - obstacle.x, y - obstacle.y) < this.radius + obstacle.radius;
      }
      return (
        x + this.radius > obstacle.x &&
        x - this.radius < obstacle.x + obstacle.width &&
        y + this.radius > obstacle.y &&
        y - this.radius < obstacle.y + obstacle.height
      );
    });
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = "rgba(5, 20, 14, 0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 14, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    const moving = Math.abs(this.velocityX) + Math.abs(this.velocityY) > 8;
    const frame = moving ? Math.floor(this.animationTime * 8) % 2 : 0;
    const side = this.facing === "left" ? -1 : 1;
    ctx.scale(side * 2, 2);

    if (this.facing === "left" || this.facing === "right") {
      this.drawSideSprite(ctx, frame);
    } else if (this.facing === "up") {
      this.drawBackSprite(ctx, frame);
    } else {
      this.drawFrontSprite(ctx, frame);
    }
    ctx.restore();
  }

  drawFrontSprite(ctx, frame) {
    const legOffset = frame ? 1 : 0;
    ctx.fillStyle = "#17301f";
    ctx.fillRect(-4, 5 + legOffset, 3, 3);
    ctx.fillRect(1, 5 + (frame ? 0 : 1), 3, 3);
    ctx.fillStyle = "#d9ef77";
    ctx.fillRect(-5, 0, 10, 6);
    ctx.fillStyle = "#e4be77";
    ctx.fillRect(-4, -5, 8, 6);
    ctx.fillStyle = "#2d6a43";
    ctx.fillRect(-5, -7, 10, 3);
    ctx.fillRect(-6, -5, 12, 2);
    ctx.fillStyle = "#17301f";
    ctx.fillRect(-3, -3, 2, 2);
    ctx.fillRect(1, -3, 2, 2);
    ctx.fillStyle = "#f4d7a1";
    ctx.fillRect(-1, 0, 2, 1);
  }

  drawBackSprite(ctx, frame) {
    const legOffset = frame ? 1 : 0;
    ctx.fillStyle = "#17301f";
    ctx.fillRect(-4, 5 + legOffset, 3, 3);
    ctx.fillRect(1, 5 + (frame ? 0 : 1), 3, 3);
    ctx.fillStyle = "#d9ef77";
    ctx.fillRect(-5, 0, 10, 6);
    ctx.fillStyle = "#e4be77";
    ctx.fillRect(-4, -5, 8, 6);
    ctx.fillStyle = "#2d6a43";
    ctx.fillRect(-5, -7, 10, 3);
    ctx.fillRect(-6, -5, 12, 2);
    ctx.fillStyle = "#17301f";
    ctx.fillRect(-3, -2, 6, 2);
  }

  drawSideSprite(ctx, frame) {
    const legOffset = frame ? 1 : 0;
    ctx.fillStyle = "#17301f";
    ctx.fillRect(-3, 5 + legOffset, 3, 3);
    ctx.fillRect(1, 5 + (frame ? 0 : 1), 3, 3);
    ctx.fillStyle = "#d9ef77";
    ctx.fillRect(-4, 0, 9, 6);
    ctx.fillStyle = "#e4be77";
    ctx.fillRect(-3, -5, 8, 6);
    ctx.fillStyle = "#2d6a43";
    ctx.fillRect(-4, -7, 9, 3);
    ctx.fillRect(-5, -5, 11, 2);
    ctx.fillStyle = "#17301f";
    ctx.fillRect(2, -3, 2, 2);
    ctx.fillStyle = "#f4d7a1";
    ctx.fillRect(4, 0, 2, 1);
  }
}

class Enemy {
  constructor(config) {
    this.x = config.x;
    this.y = config.y;
    this.startX = config.x;
    this.startY = config.y;
    this.radius = config.radius;
    this.patrolX = config.patrolX;
    this.patrolY = config.patrolY;
    this.speed = config.speed;
    this.direction = horizontalDirection(config) ? 1 : -1;
  }

  update(deltaTime) {
    const horizontal = Math.abs(this.patrolX - this.startX) > 10;
    const axis = horizontal ? "x" : "y";
    const target = horizontal ? this.patrolX : this.patrolY;
    const start = horizontal ? this.startX : this.startY;
    const current = horizontal ? this.x : this.y;

    if (Math.abs(current - target) < 2) this.direction *= -1;
    if (Math.abs(current - start) < 2) this.direction *= -1;
    const movement = this.direction * this.speed * deltaTime;
    if (horizontal) this.x += movement;
    else this.y += movement;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.fillStyle = "#263a29";
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius + 8, this.radius, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9fcf87";
    ctx.beginPath();
    ctx.arc(-7, -6, 3, 0, Math.PI * 2);
    ctx.arc(7, -6, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function horizontalDirection(config) {
  return config.patrolX >= config.x;
}

class Game {
  constructor() {
    this.input = new Input();
    this.currentLevelIndex = 0;
    this.state = "menu";
    this.lastTime = 0;
    this.fireflies = [];
    this.enemies = [];
    this.collected = 0;
    this.resourcesCollected = { energy: 0, stamina: 0 };
    this.timeRemaining = 0;
    this.activeSwitches = new Set();
    this.loadLevel(0);

    startButton.addEventListener("click", () => {
      if (this.state === "finished" && this.nextLevel) {
        this.loadLevel(this.currentLevelIndex + 1);
        this.start();
      } else if (this.state === "finished") this.restart();
      else this.start();
    });
    window.addEventListener("keydown", (event) => {
      if (event.key.toLowerCase() === "r") this.restart();
    });
    requestAnimationFrame((time) => this.loop(time));
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    const config = LEVELS[index];
    levelNumber.textContent = `${index + 1} / ${LEVELS.length}`;
    this.player = new Player(config);
    this.fireflies = config.fireflies.map((item) => ({ ...item, collected: false }));
    this.resources = (config.resources || []).map((item) => ({ ...item, collected: false }));
    this.enemies = config.enemies.map((item) => new Enemy(item));
    this.collected = 0;
    this.resourcesCollected = { energy: 0, stamina: 0 };
    this.timeRemaining = config.timeLimit || 0;
    this.activeSwitches.clear();
  }

  start() {
    this.state = "playing";
    screenMessage.classList.add("hidden");
  }

  restart() {
    this.loadLevel(this.currentLevelIndex);
    this.start();
  }

  loop(time) {
    const deltaTime = Math.min((time - this.lastTime) / 1000 || 0, 0.033);
    this.lastTime = time;
    if (this.state === "playing") this.update(deltaTime);
    this.draw();
    requestAnimationFrame((nextTime) => this.loop(nextTime));
  }

  update(deltaTime) {
    const config = LEVELS[this.currentLevelIndex];
    if (config.timeLimit) {
      this.timeRemaining = Math.max(0, this.timeRemaining - deltaTime);
      if (this.timeRemaining === 0) {
        this.finish(false, "The swamp closed in before you reached the exit.");
        return;
      }
    }
    const obstacles = [
      ...config.water,
      ...config.rocks,
      ...(config.dangerousZones || []),
      ...(config.blockedPaths || [])
    ];
    this.player.update(
      deltaTime,
      this.input,
      obstacles,
      config.paths,
      config.mud || [],
      this.activeSwitches,
      config.thickGrass || []
    );
    this.updateSwitches(config);
    this.enemies.forEach((enemy) => enemy.update(deltaTime));

    this.fireflies.forEach((firefly) => {
      if (!firefly.collected && this.distance(this.player, firefly) < 27) {
        firefly.collected = true;
        this.collected += 1;
      }
    });

    this.resources.forEach((resource) => {
      if (!resource.collected && this.distance(this.player, resource) < 27) {
        resource.collected = true;
        this.resourcesCollected[resource.type] += 1;
        if (
          this.resourcesCollected.energy + this.resourcesCollected.stamina >
          config.resourceLimit
        ) {
          this.resourcesCollected[resource.type] -= 1;
          resource.collected = false;
          return;
        }
        this.player.stamina = Math.min(
          this.player.maxStamina,
          this.player.stamina + (resource.type === "energy" ? 20 : 40)
        );
      }
    });

    const hitEnemy = this.enemies.some((enemy) =>
      this.distance(this.player, enemy) < this.player.radius + enemy.radius
    );
    if (hitEnemy) this.finish(false, "The alligator got you!");

    const exit = config.exit || config.shrine;
    if (
      this.collected >= config.requiredFireflies &&
      this.distance(this.player, exit) < exit.radius
    ) {
      this.finish(
        true,
        `${config.name} complete!`,
        this.currentLevelIndex < LEVELS.length - 1,
        config.timeLimit ? Math.ceil(this.timeRemaining) : null
      );
    }
  }

  distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  updateSwitches(config) {
    const leverPressed = this.input.isPressed("e");
    (config.switches || []).forEach((switched) => {
      const near = this.distance(this.player, switched) < switched.radius + this.player.radius;
      if (switched.type === "pressure" && near) {
        this.activeSwitches.add(switched.target);
      } else if (
        switched.type === "lever" &&
        near &&
        leverPressed
      ) {
        this.activeSwitches.add(switched.target);
      }
    });
  }

  finish(won, message, nextLevel = false, timeLeft = null) {
    this.state = "finished";
    screenMessage.classList.remove("hidden");
    screenMessage.querySelector("h2").textContent = won ? "Level Complete" : "Swamped!";
    screenMessage.querySelector("p").textContent = message;
    if (won && timeLeft !== null) {
      screenMessage.querySelector("p").textContent =
        `${message} Time remaining: ${timeLeft}s`;
    }
    this.nextLevel = nextLevel;
    startButton.textContent = nextLevel
      ? `Enter Level ${this.currentLevelIndex + 2}`
      : won ? "Play Again" : "Try Again";
  }

  draw() {
    this.drawBackground();
    const config = LEVELS[this.currentLevelIndex];
    config.water.forEach((water) => this.drawWater(water));
    (config.dangerousZones || []).forEach((zone) => this.drawDangerousZone(zone));
    (config.mud || []).forEach((mud) => this.drawMud(mud));
    (config.blockedPaths || []).forEach((blocked) =>
      this.drawBlockedPath(blocked, this.activeSwitches.has(blocked.switchId))
    );
    (config.switches || []).forEach((switched) =>
      this.drawSwitch(switched, this.activeSwitches.has(switched.target))
    );
    config.grass.forEach((grass) => this.drawGrass(grass));
    config.safeZones.forEach((zone) => this.drawSafeZone(zone));
    config.paths.forEach((path) => this.drawPath(path));
    config.rocks.forEach((rock) => this.drawRock(rock));
    (config.thickGrass || []).forEach((grass) => this.drawThickGrass(grass));
    if (config.exit) this.drawExit(config.exit);
    else this.drawShrine(config.shrine);
    this.fireflies.forEach((firefly) => {
      if (!firefly.collected) this.drawFirefly(firefly);
    });
    this.resources.forEach((resource) => {
      if (!resource.collected) this.drawResource(resource);
    });
    this.enemies.forEach((enemy) => enemy.draw(context));
    this.player.draw(context);
    if (config.fog) this.drawFog(config.fog);
    this.drawHud(config);
  }

  drawBackground() {
    const gradient = context.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, "#2d6042");
    gradient.addColorStop(1, "#163b2b");
    context.fillStyle = gradient;
    context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    context.fillStyle = "rgba(148, 182, 105, 0.11)";
    for (let x = 0; x < GAME_WIDTH; x += 52) {
      context.beginPath();
      context.arc(x, (x * 13) % 110, 25, 0, Math.PI * 2);
      context.fill();
    }

    context.strokeStyle = "rgba(204, 228, 144, 0.16)";
    context.lineWidth = 2;
    for (let i = 0; i < 13; i += 1) {
      const x = 22 + i * 79;
      context.beginPath();
      context.moveTo(x, GAME_HEIGHT);
      context.quadraticCurveTo(x - 18, 475, x + 7, 442);
      context.stroke();
    }
  }

  drawWater(rect) {
    context.fillStyle = rect.deep ? "#1f5557" : "#2b6d64";
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
    context.strokeStyle = "rgba(177, 225, 194, 0.25)";
    context.lineWidth = 2;
    for (let y = rect.y + 18; y < rect.y + rect.height; y += 25) {
      context.beginPath();
      context.moveTo(rect.x + 12, y);
      context.quadraticCurveTo(rect.x + rect.width / 2, y - 8, rect.x + rect.width - 12, y);
      context.stroke();
    }
  }

  drawThickGrass(rect) {
      context.fillStyle = "#315d35";
      context.fillRect(rect.x, rect.y, rect.width, rect.height);
      context.strokeStyle = "rgba(150, 191, 99, 0.48)";
      context.lineWidth = 2;
      for (let x = rect.x + 8; x < rect.x + rect.width; x += 15) {
        for (let y = rect.y + 8; y < rect.y + rect.height; y += 18) {
          context.beginPath();
          context.moveTo(x, y + 6);
          context.lineTo(x - 4, y - 5);
          context.moveTo(x, y + 6);
          context.lineTo(x + 5, y - 4);
          context.stroke();
        }
      }
  }

  drawFog(fog) {
      context.save();
      context.fillStyle = `rgba(205, 221, 206, ${fog.opacity})`;
      fog.patches.forEach((patch) => {
        const gradient = context.createRadialGradient(
          patch.x,
          patch.y,
          5,
          patch.x,
          patch.y,
          patch.radius
        );
        gradient.addColorStop(0, "rgba(210, 225, 211, 0.82)");
        gradient.addColorStop(1, "rgba(210, 225, 211, 0)");
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(patch.x, patch.y, patch.radius, 0, Math.PI * 2);
        context.fill();
      });
      context.restore();
  }

  drawMud(rect) {
    context.fillStyle = "#6a4a2c";
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
    context.strokeStyle = "rgba(190, 139, 82, 0.55)";
    context.lineWidth = 2;
    context.strokeRect(rect.x + 2, rect.y + 2, rect.width - 4, rect.height - 4);
    context.fillStyle = "rgba(32, 24, 19, 0.35)";
    for (let x = rect.x + 18; x < rect.x + rect.width; x += 30) {
      context.beginPath();
      context.arc(x, rect.y + rect.height / 2, 4, 0, Math.PI * 2);
      context.fill();
    }
  }

  drawBlockedPath(blocked, open) {
      context.save();
      context.fillStyle = open ? "rgba(95, 73, 48, 0.45)" : "#8b633d";
      context.fillRect(blocked.x, blocked.y, blocked.width, blocked.height);
      context.strokeStyle = open ? "#b79568" : "#d4ae72";
      context.lineWidth = 3;
      context.strokeRect(blocked.x + 2, blocked.y + 2, blocked.width - 4, blocked.height - 4);
      if (open) {
        context.fillStyle = "#d9ef77";
        context.fillRect(blocked.x + 8, blocked.y + 22, blocked.width - 16, 6);
      }
      context.restore();
  }

  drawSwitch(switched, active) {
      context.save();
      context.translate(switched.x, switched.y);
      if (switched.type === "pressure") {
        context.fillStyle = active ? "#d9ef77" : "#738060";
        context.fillRect(-18, -7, 36, 14);
        context.strokeStyle = "#d8dfc4";
        context.lineWidth = 2;
        context.strokeRect(-18, -7, 36, 14);
      } else {
        context.fillStyle = "#6f4b2f";
        context.fillRect(-4, -18, 8, 36);
        context.strokeStyle = "#c5935d";
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(active ? 22 : -22, active ? -14 : -14);
        context.stroke();
        context.fillStyle = active ? "#d9ef77" : "#d4ae72";
        context.beginPath();
        context.arc(active ? 22 : -22, -14, 7, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
  }

  drawDangerousZone(rect) {
    context.fillStyle = "#315144";
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
    context.strokeStyle = "rgba(213, 94, 70, 0.58)";
    context.lineWidth = 3;
    context.strokeRect(rect.x + 2, rect.y + 2, rect.width - 4, rect.height - 4);
    context.fillStyle = "rgba(213, 94, 70, 0.22)";
    for (let x = rect.x + 18; x < rect.x + rect.width; x += 35) {
      context.beginPath();
      context.arc(x, rect.y + rect.height / 2, 7, 0, Math.PI * 2);
      context.fill();
    }
  }

  drawGrass(rect) {
    context.fillStyle = "#3f7045";
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
    context.strokeStyle = "rgba(169, 205, 111, 0.22)";
    context.lineWidth = 2;
    for (let x = rect.x + 12; x < rect.x + rect.width; x += 28) {
      for (let y = rect.y + 12; y < rect.y + rect.height; y += 26) {
        context.beginPath();
        context.moveTo(x, y + 5);
        context.lineTo(x - 3, y - 3);
        context.moveTo(x, y + 5);
        context.lineTo(x + 4, y - 2);
        context.stroke();
      }
    }
  }

  drawSafeZone(zone) {
    context.save();
    context.fillStyle = "rgba(178, 221, 120, 0.13)";
    context.strokeStyle = "rgba(219, 239, 119, 0.45)";
    context.setLineDash([7, 7]);
    context.beginPath();
    context.arc(zone.x, zone.y, zone.radius, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = "#d9ef77";
    context.font = "700 11px system-ui";
    context.textAlign = "center";
    context.fillText(zone.label, zone.x, zone.y - zone.radius - 8);
    context.restore();
  }

  drawPath(rect) {
    context.fillStyle = "#7f5f3b";
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
    context.strokeStyle = "#b58a55";
    context.lineWidth = 2;
    context.strokeRect(rect.x + 2, rect.y + 2, rect.width - 4, rect.height - 4);

    context.strokeStyle = "rgba(47, 33, 22, 0.55)";
    context.lineWidth = 1;
    const horizontal = rect.width > rect.height;
    const length = horizontal ? rect.width : rect.height;
    for (let offset = 18; offset < length; offset += 26) {
      context.beginPath();
      if (horizontal) {
        context.moveTo(rect.x + offset, rect.y + 7);
        context.lineTo(rect.x + offset, rect.y + rect.height - 7);
      } else {
        context.moveTo(rect.x + 7, rect.y + offset);
        context.lineTo(rect.x + rect.width - 7, rect.y + offset);
      }
      context.stroke();
    }
  }

  drawRock(rock) {
    context.fillStyle = "#657166";
    context.beginPath();
    context.arc(rock.x, rock.y, rock.radius, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#879083";
    context.beginPath();
    context.arc(rock.x - 5, rock.y - 6, rock.radius * 0.48, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#424c45";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(rock.x, rock.y, rock.radius, 0.2, Math.PI * 1.45);
    context.stroke();
  }

  drawShrine(shrine) {
    context.fillStyle = "#8b8f67";
    context.fillRect(shrine.x - 28, shrine.y - 17, 56, 43);
    context.fillStyle = "#c4bd82";
    context.beginPath();
    context.moveTo(shrine.x - 38, shrine.y - 17);
    context.lineTo(shrine.x, shrine.y - 48);
    context.lineTo(shrine.x + 38, shrine.y - 17);
    context.closePath();
    context.fill();
    context.fillStyle = "#2d3d31";
    context.fillRect(shrine.x - 8, shrine.y + 3, 16, 23);
  }

  drawExit(exit) {
    context.fillStyle = "#b9c7a4";
    context.fillRect(exit.x - 30, exit.y - 34, 60, 68);
    context.fillStyle = "#314736";
    context.fillRect(exit.x - 16, exit.y - 18, 32, 52);
    context.fillStyle = "#d9ef77";
    context.beginPath();
    context.arc(exit.x, exit.y - 44, 7, 0, Math.PI * 2);
    context.fill();
  }

  drawFirefly(firefly) {
    context.save();
    context.shadowBlur = 18;
    context.shadowColor = "#e7f879";
    context.fillStyle = "#e7f879";
    context.beginPath();
    context.arc(firefly.x, firefly.y, 7, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  drawResource(resource) {
    context.save();
    context.translate(resource.x, resource.y);
    context.shadowBlur = 12;
    context.shadowColor = resource.type === "energy" ? "#e8b45a" : "#85d6bb";
    context.fillStyle = resource.type === "energy" ? "#e8b45a" : "#85d6bb";
    context.fillRect(-9, -11, 18, 22);
    context.fillStyle = "#17301f";
    context.font = "700 14px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(resource.type === "energy" ? "+" : "S", 0, 1);
    context.restore();
  }

  drawHud(config) {
    const energyTotal = (config.resources || []).filter((item) => item.type === "energy").length;
    const staminaTotal = (config.resources || []).filter((item) => item.type === "stamina").length;
    context.fillStyle = "rgba(5, 25, 17, 0.84)";
    context.fillRect(18, 18, 250, 126);
    context.fillStyle = "#e8f4dc";
    context.font = "700 15px system-ui";
    context.fillText(config.name, 34, 43);
    context.fillStyle = "#b9ceaa";
    context.font = "14px system-ui";
    context.fillText(`Fireflies: ${this.collected} / ${config.requiredFireflies}`, 34, 68);

    if (config.timeLimit) {
      context.fillStyle = this.timeRemaining < 15 ? "#ef7869" : "#d9ef77";
      context.font = "700 14px system-ui";
      context.textAlign = "right";
      context.fillText(`TIME ${Math.ceil(this.timeRemaining)}s`, 250, 43);
      context.textAlign = "left";
    }

    context.fillStyle = "#b9ceaa";
    context.font = "700 12px system-ui";
    context.fillText(this.player.isRunning ? "STAMINA · RUNNING" : "STAMINA", 34, 87);
    context.fillStyle = "#263e31";
    context.fillRect(34, 94, 218, 8);
    context.fillStyle = this.player.stamina < 25 ? "#ef7869" : "#d9ef77";
    context.fillRect(34, 94, 218 * (this.player.stamina / this.player.maxStamina), 8);

    context.fillStyle = "#b9ceaa";
    context.font = "700 12px system-ui";
    context.fillText(
      `ENERGY ${this.resourcesCollected.energy}/${energyTotal}  ·  RECOVERY ${this.resourcesCollected.stamina}/${staminaTotal}`,
      34,
      119
    );

    if (config.resourceLimit) {
      const resourceCount =
        this.resourcesCollected.energy + this.resourcesCollected.stamina;
      context.fillStyle = "#b9ceaa";
      context.font = "700 12px system-ui";
      context.fillText(
        `SUPPLY LIMIT ${resourceCount}/${config.resourceLimit}`,
        34,
        136
      );
    }

    context.fillStyle = "rgba(5, 25, 17, 0.84)";
    context.fillRect(18, GAME_HEIGHT - 52, 470, 34);
    context.fillStyle = "#d9ef77";
    context.font = "700 13px system-ui";
    context.fillText(config.tip || "TIP: Follow wooden paths. Rocks and deep water block movement.", 34, GAME_HEIGHT - 30);
  }
}

new Game();
