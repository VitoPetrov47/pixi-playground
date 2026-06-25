import { Container, Graphics, Text, TextStyle } from "pixi.js";

export class UIOverlay extends Container {
  public title: Text;
  public button: Graphics;
  public buttonText: Text;

  constructor() {
    super();

    const bg = new Graphics()
      .rect(0, 0, 900, 600)
      .fill({ color: 0x000000, alpha: 0.65 });

    this.addChild(bg);

    this.title = new Text({
      text: "",
      style: new TextStyle({ fill: "#fff", fontSize: 42, align: "center" })
    });

    this.title.anchor.set(0.5);
    this.title.position.set(450, 220);

    this.button = new Graphics()
      .roundRect(0, 0, 250, 70, 15)
      .fill("#3b82f6");

    this.button.position.set(325, 340);
    this.button.eventMode = "static";
    this.button.cursor = "pointer";

    this.buttonText = new Text({
      text: "",
      style: new TextStyle({ fill: "#fff", fontSize: 28 })
    });

    this.buttonText.anchor.set(0.5);
    this.buttonText.position.set(450, 375);

    this.addChild(this.title, this.button, this.buttonText);
  }
}