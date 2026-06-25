import { Application } from "pixi.js";
import { MainScene } from "./MainScene";
import { InputManager } from "./core/InputManager";

export class Game {
  private app: Application | null = null;
  private initPromise: Promise<void> | null = null;
  private input: InputManager | null = null;

  init(container: HTMLElement) {
    this.initPromise = this._init(container);
    return this.initPromise;
  }

  private async _init(container: HTMLElement) {
    const app = new Application();

    await app.init({
      resizeTo: container,
      background: "#1d1d1d",
    });

    if (!container.isConnected) {
      app.destroy();
      return;
    }

    container.appendChild(app.canvas);

    this.input = new InputManager();

    const scene = new MainScene(this.input);
    app.stage.addChild(scene);

    app.ticker.add((ticker) => {
      scene.update(ticker.deltaTime);
    });

    this.app = app;
  }

  destroy() {
    this.input?.destroy();
    this.input = null;

    if (this.app) {
      this.app.canvas?.remove();
      this.app.destroy();
      this.app = null;
    }
  }
}