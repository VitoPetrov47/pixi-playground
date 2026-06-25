import { Container, Text, TextStyle } from "pixi.js";

export class ScoreHUD extends Container {
  private scoreLabel: Text;

  constructor() {
    super();

    this.scoreLabel = new Text({
      text: "Score: 0",
      style: new TextStyle({ fill: "#ffffff", fontSize: 24 }),
    });

    this.scoreLabel.x = 20;
    this.scoreLabel.y = 20;
    this.addChild(this.scoreLabel);
  }

  public setScore(score: number) {
    this.scoreLabel.text = `Score: ${score}`;
  }
}