import { Container, Graphics } from "pixi.js";

export interface StarCollectResult {
  scoreGained: number;
  speedBoost: number;
}

export class StarField {
  private readonly world: Container;
  private readonly halfWorld: number;

  private normalStars: Graphics[] = [];
  private greenStars: Graphics[] = [];

  constructor(
    world: Container,
    halfWorld: number,
    normalCount: number,
    greenCount: number
  ) {
    this.world = world;
    this.halfWorld = halfWorld;

    this.spawnNormal(normalCount);
    this.spawnGreen(greenCount);
  }

  private makeStar(points: number, radius: number, color: number, x: number, y: number) {
    const g = new Graphics();
    g.star(0, 0, points, radius);
    g.fill(color);
    g.x = x;
    g.y = y;
    this.world.addChild(g);
    return g;
  }

  private randomPos() {
    const range = this.halfWorld - 150;
    return {
      x: (Math.random() * 2 - 1) * range,
      y: (Math.random() * 2 - 1) * range,
    };
  }

  // ---- Spawners ----

  private spawnNormal(count: number) {
    for (let i = 0; i < count; i++) {
      const { x, y } = this.randomPos();
      this.normalStars.push(this.makeStar(5, 12, 0xffd700, x, y));
    }
  }

  private spawnGreen(count: number) {
    for (let i = 0; i < count; i++) {
      const { x, y } = this.randomPos();
      this.greenStars.push(this.makeStar(5, 18, 0x22c55e, x, y));
    }
  }

  public checkNormalCollisions(px: number, py: number, playerRadius: number): StarCollectResult {
    const collectRadius = 40;
    let scoreGained = 0;

    for (let i = this.normalStars.length - 1; i >= 0; i--) {
      const star = this.normalStars[i];
      const dx = star.x - px;
      const dy = star.y - py;

      if (Math.sqrt(dx * dx + dy * dy) < playerRadius + collectRadius) {
        scoreGained += 50;
        this.world.removeChild(star);
        this.normalStars.splice(i, 1);
      }
    }

    return { scoreGained, speedBoost: 0 };
  }

  public checkGreenCollisions(px: number, py: number, playerRadius: number): StarCollectResult {
    const collectRadius = 50;
    let scoreGained = 0;
    let speedBoost = 0;

    for (let i = this.greenStars.length - 1; i >= 0; i--) {
      const star = this.greenStars[i];
      const dx = star.x - px;
      const dy = star.y - py;

      if (Math.sqrt(dx * dx + dy * dy) < playerRadius + collectRadius) {
        scoreGained += 50;
        speedBoost += 0.35;
        this.world.removeChild(star);
        this.greenStars.splice(i, 1);
      }
    }

    return { scoreGained, speedBoost };
  }

  public get normalRemaining() { return this.normalStars.length; }

  public destroy() {
    for (const s of this.normalStars) this.world.removeChild(s);
    for (const s of this.greenStars) this.world.removeChild(s);
    this.normalStars = [];
    this.greenStars = [];
  }
}