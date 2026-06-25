import { useEffect, useRef } from "react";
import { Game } from "../game/Game";

function App() {
  const ref = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);

  useEffect(() => {
    if (!ref.current) return;

    const game = new Game();
    gameRef.current = game;

    game.init(ref.current);

    return () => {
      gameRef.current?.destroy();
      gameRef.current = null;
    };
  }, []);

  return  <div
      ref={ref}
      style={{
        width: "900px",
        height: "600px",
        margin: "40px auto",
        border: "1px solid #333",
        overflow: "hidden",
      }}
    />;
}

export default App;