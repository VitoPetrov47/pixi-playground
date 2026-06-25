import { Container, Graphics, Text, TextStyle } from "pixi.js";

export type OverlayAction = () => void;

export class Overlay extends Container {
  private title: Text;
  private button: Graphics;
  private buttonText: Text;

  constructor(width = 900, height = 600) {
    super();

    const bg = new Graphics();
    bg.rect(0, 0, width, height);
    bg.fill({ color: 0x000000, alpha: 0.65 });
    this.addChild(bg);

    this.title = new Text({
      text: "",
      style: new TextStyle({ fill: "#ffffff", fontSize: 42, align: "center" }),
    });
    this.title.anchor.set(0.5);
    this.title.x = width / 2;
    this.title.y = height * 0.37;
    this.addChild(this.title);

    this.button = new Graphics();
    this.button.roundRect(0, 0, 250, 70, 15).fill("#3b82f6");
    this.button.x = width / 2 - 125;
    this.button.y = height * 0.57;
    this.button.eventMode = "static";
    this.button.cursor = "pointer";
    this.addChild(this.button);

    this.buttonText = new Text({
      text: "",
      style: new TextStyle({ fill: "#ffffff", fontSize: 28 }),
    });
    this.buttonText.anchor.set(0.5);
    this.buttonText.x = width / 2;
    this.buttonText.y = height * 0.57 + 35;
    this.addChild(this.buttonText);
  }

  public show(titleText: string, btnLabel: string, onPress: OverlayAction) {
    this.title.text = titleText;
    this.buttonText.text = btnLabel;
    this.button.removeAllListeners();
    this.button.on("pointerdown", onPress);
    this.visible = true;
  }

  public hide() {
    this.visible = false;
  }
}