import { Container, Graphics } from "pixi.js";
import { InputManager } from "./core/InputManager";
import { Player } from "./entities/Player";
import { Enemy } from "./entities/Enemy";
import type { EnemyConfig } from "./entities/Enemy";
import { StarField } from "./entities/StarField";
import { ScoreHUD } from "./ui/ScoreHUD";
import { Overlay } from "./ui/Overlay";

type GameState = "menu" | "playing" | "win" | "lose";

const WORLD_SIZE = 2000;
const SCREEN_W = 900;
const SCREEN_H = 600;
const NORMAL_STAR_COUNT = 21;
const GREEN_STAR_COUNT = 5;
const ENEMY_COUNT = 5;
const ENEMY_BASE_SPEED = 1.5;
const ENEMY_DETECTION_RADIUS = 300;
const ENEMY_MEMORY_TIME = 120;
const CAMERA_SPEED = 0.1;
const MIN_ENEMY_SPAWN_DIST = 450;
const MAX_PLAYER_SPEED = 8;

export class MainScene extends Container {
  private world: Container;

  private player: Player;
  private enemies: Enemy[] = [];
  private starField!: StarField;

  private hud: ScoreHUD;
  private overlay: Overlay;

  private cameraX = 0;
  private cameraY = 0;
  private halfWorld = WORLD_SIZE / 2;

  private score = 0;
  private time = 0;
  private gameState: GameState = "menu";

  private input: InputManager;

  constructor(input: InputManager) {
    super();
    this.input = input;

    this.world = new Container();
    this.addChild(this.world);

    this.createGrid();

    this.player = new Player();
    this.world.addChild(this.player);

    this.resetStarsAndEnemies();

    this.hud = new ScoreHUD();
    this.addChild(this.hud);

    this.overlay = new Overlay(SCREEN_W, SCREEN_H);
    this.addChild(this.overlay);

    this.showStartMenu();
  }

  // --------------------------------
  // World decoration
  // --------------------------------
  private createGrid() {
    const grid = new Graphics();
    const size = WORLD_SIZE;
    const step = 50;

    for (let x = -size; x <= size; x += step) {
      grid.moveTo(x, -size);
      grid.lineTo(x, size);
    }
    for (let y = -size; y <= size; y += step) {
      grid.moveTo(-size, y);
      grid.lineTo(size, y);
    }

    grid.stroke({ width: 1, color: 0x333333 });
    this.world.addChild(grid);
  }

  // --------------------------------
  // Entity management
  // --------------------------------
  private resetStarsAndEnemies() {
    this.starField?.destroy();
    for (const e of this.enemies) this.world.removeChild(e.gfx);
    this.enemies = [];

    this.starField = new StarField(
      this.world,
      this.halfWorld,
      NORMAL_STAR_COUNT,
      GREEN_STAR_COUNT
    );

    const cfg: EnemyConfig = {
      baseSpeed: ENEMY_BASE_SPEED,
      detectionRadius: ENEMY_DETECTION_RADIUS,
      memoryTime: ENEMY_MEMORY_TIME,
      halfWorld: this.halfWorld,
    };

    const range = this.halfWorld - 200;

    for (let i = 0; i < ENEMY_COUNT; i++) {
      let x = 0, y = 0;
      do {
        x = (Math.random() * 2 - 1) * range;
        y = (Math.random() * 2 - 1) * range;
      } while (Math.sqrt(x * x + y * y) < MIN_ENEMY_SPAWN_DIST);

      const enemy = new Enemy(x, y, cfg);
      this.world.addChild(enemy.gfx);
      this.enemies.push(enemy);
    }
  }

  // --------------------------------
  // Difficulty scaling
  // --------------------------------
  private get collectedStars() {
    return NORMAL_STAR_COUNT - this.starField.normalRemaining;
  }

  private get difficultyMultiplier() {
    return 1 + this.collectedStars * 0.1;
  }

  private get scaledEnemySpeed() {
    return ENEMY_BASE_SPEED * this.difficultyMultiplier;
  }

  private get scaledDetectionRadius() {
    return ENEMY_DETECTION_RADIUS * this.difficultyMultiplier;
  }

  // --------------------------------
  // Overlay / game flow
  // --------------------------------
  private showStartMenu() {
    this.gameState = "menu";
    this.overlay.show("Collect all stars!", "Start Game", () => this.startGame());
  }

  private startGame() {
    this.gameState = "playing";
    this.time = 0;
    this.player.speed = 5;
    this.overlay.hide();
  }

  private winGame() {
    if (this.gameState !== "playing") return;
    this.gameState = "win";
    this.overlay.show(
      `YOU WIN!\n\nTime: ${this.time.toFixed(1)}s\n\nScore: ${this.score}`,
      "Play Again",
      () => this.restartGame()
    );
  }

  private loseGame() {
    if (this.gameState !== "playing") return;
    this.gameState = "lose";
    this.overlay.show(
      `YOU LOSE!\n\nScore: ${this.score}\n\nTime: ${this.time.toFixed(1)}s`,
      "Play Again",
      () => this.restartGame()
    );
  }

  private restartGame() {
    this.score = 0;
    this.time = 0;
    this.hud.setScore(0);

    this.player.x = 0;
    this.player.y = 0;
    this.player.speed = 5;

    this.resetStarsAndEnemies();
    this.overlay.hide();
    this.gameState = "playing";
  }

  // --------------------------------
  // Camera
  // --------------------------------
  private updateCamera() {
    this.cameraX += (this.player.x - this.cameraX) * CAMERA_SPEED;
    this.cameraY += (this.player.y - this.cameraY) * CAMERA_SPEED;

    const hw = this.halfWorld;
    const sx = SCREEN_W / 2;
    const sy = SCREEN_H / 2;

    this.cameraX = Math.max(-hw + sx, Math.min(hw - sx, this.cameraX));
    this.cameraY = Math.max(-hw + sy, Math.min(hw - sy, this.cameraY));

    this.world.x = -this.cameraX + sx;
    this.world.y = -this.cameraY + sy;
  }

  // --------------------------------
  // Update loop
  // --------------------------------
  public update(delta: number) {
    if (this.gameState !== "playing") return;

    this.time += delta / 60;

    // — Player movement
    const speed = this.player.speed * delta;

    if (this.input.isDown("KeyW") || this.input.isDown("ArrowUp"))    this.player.y -= speed;
    if (this.input.isDown("KeyS") || this.input.isDown("ArrowDown"))  this.player.y += speed;
    if (this.input.isDown("KeyA") || this.input.isDown("ArrowLeft"))  this.player.x -= speed;
    if (this.input.isDown("KeyD") || this.input.isDown("ArrowRight")) this.player.x += speed;

    this.player.clampToBounds(this.halfWorld);

    this.updateCamera();

    const normal = this.starField.checkNormalCollisions(
      this.player.x, this.player.y, this.player.radius
    );

    const green = this.starField.checkGreenCollisions(
      this.player.x, this.player.y, this.player.radius
    );

    const gained = normal.scoreGained + green.scoreGained;

    if (gained > 0) {
      this.score += gained;
      this.hud.setScore(this.score);
    }

    if (green.speedBoost > 0) {
      this.player.speed = Math.min(this.player.speed + green.speedBoost, MAX_PLAYER_SPEED);
    }

    if (this.starField.normalRemaining === 0) {
      this.winGame();
      return;
    }

    for (const enemy of this.enemies) {
      enemy.update(
        this.player.x, this.player.y,
        this.scaledEnemySpeed,
        this.scaledDetectionRadius
      );
    }

    const killDist = this.player.radius + 50;
    for (const enemy of this.enemies) {
      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      if (Math.sqrt(dx * dx + dy * dy) < killDist) {
        this.loseGame();
        return;
      }
    }
  }
}