import { useEffect, useState } from "react";
import "../styles/game.css";

const FRAME_WIDTH = 1280;
const FRAME_HEIGHT = 720;

const calcScale = () => Math.min(window.innerWidth / FRAME_WIDTH, window.innerHeight / FRAME_HEIGHT);

/*
1280×720の画面枠を、ウィンドウの大きさに合わせて拡大・縮小して表示する．
 */
function GameStage({ children }) {
  const [scale, setScale] = useState(calcScale);

  useEffect(() => {
    const handleResize = () => setScale(calcScale());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="game-stage">
      <div id="game" className="game-frame" style={{ transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

export default GameStage;
