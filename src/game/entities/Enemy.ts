import { Graphics } from "pixi.js";

type EnemyState = "wander" | "chase";

export interface EnemyConfig {
  baseSpeed: number;
  detectionRadius: number;
  memoryTime: number;
  halfWorld: number;
}

export class Enemy {
  public readonly gfx: Graphics;
  public readonly radius = 50;

  private state: EnemyState = "wander";
  private velocity: { x: number; y: number };
  private memory = 0;

  private cfg: EnemyConfig;

  constructor(x: number, y: number, cfg: EnemyConfig) {
    this.cfg = cfg;

    this.gfx = new Graphics();
    this.gfx.circle(0, 0, this.radius);
    this.gfx.fill(0xff4444);
    this.gfx.x = x;
    this.gfx.y = y;

    const angle = Math.random() * Math.PI * 2;
    this.velocity = {
      x: Math.cos(angle) * cfg.baseSpeed,
      y: Math.sin(angle) * cfg.baseSpeed,
    };
  }

  public update(
    playerX: number,
    playerY: number,
    speed: number,
    detectionRadius: number
  ) {
    const dx = playerX - this.gfx.x;
    const dy = playerY - this.gfx.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < detectionRadius) {
      this.state = "chase";
      this.memory = this.cfg.memoryTime;
    } else {
      this.memory = Math.max(0, this.memory - 1);
      if (this.memory === 0) this.state = "wander";
    }

    if (this.state === "chase") {
      const len = Math.max(dist, 0.001);
      this.gfx.x += (dx / len) * speed;
      this.gfx.y += (dy / len) * speed;
    } else {
      this.gfx.x += this.velocity.x;
      this.gfx.y += this.velocity.y;

      const r = this.cfg.halfWorld;
      if (this.gfx.x < -r || this.gfx.x > r) this.velocity.x *= -1;
      if (this.gfx.y < -r || this.gfx.y > r) this.velocity.y *= -1;
    }
  }

  public get x() { return this.gfx.x; }
  public get y() { return this.gfx.y; }
}