import { Container, Graphics } from "pixi.js";

export class Player extends Container {
  private circle: Graphics;

  public speed = 5;
  public readonly radius = 60;

  constructor() {
    super();

    this.circle = new Graphics();
    this.circle.circle(0, 0, this.radius);
    this.circle.fill("#3b82f6");
    this.addChild(this.circle);
  }

  public clampToBounds(halfWorld: number) {
    const r = this.radius;
    this.x = Math.max(-halfWorld + r, Math.min(halfWorld - r, this.x));
    this.y = Math.max(-halfWorld + r, Math.min(halfWorld - r, this.y));
  }
}