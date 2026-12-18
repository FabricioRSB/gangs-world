import { useEffect, useRef, useState } from 'react';
import { Application, Container, Graphics } from 'pixi.js';

export default function CityViewport() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let app: Application | undefined;
    let disposed = false;

    async function initialize() {
      if (!hostRef.current) return;
      app = new Application();
      await app.init({
        background: '#17242a',
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        resizeTo: hostRef.current,
      });
      if (disposed || !hostRef.current) {
        app.destroy(true);
        return;
      }
      hostRef.current.appendChild(app.canvas);

      const world = new Container();
      app.stage.addChild(world);

      const ground = new Graphics().rect(-900, -600, 1800, 1200).fill('#23352f');
      world.addChild(ground);

      const water = new Graphics()
        .poly([520, -600, 900, -600, 900, 600, 360, 600, 430, 180])
        .fill('#183e50');
      world.addChild(water);

      const roads = new Graphics();
      for (let y = -420; y <= 420; y += 120) {
        roads.moveTo(-850, y).lineTo(480, y - 35);
      }
      for (let x = -720; x <= 360; x += 150) {
        roads.moveTo(x, -550).lineTo(x + 90, 550);
      }
      roads.stroke({ color: '#89918a', width: 13, alpha: 0.8 });
      world.addChild(roads);

      const blocks = new Graphics();
      for (let row = 0; row < 6; row++) {
        for (let column = 0; column < 7; column++) {
          const x = -650 + column * 150 + (row % 2) * 12;
          const y = -360 + row * 125;
          if (x > 300 && y > 80) continue;
          blocks.roundRect(x, y, 76, 48, 3).fill(row % 2 ? '#a58e70' : '#8f9b83');
          blocks.rect(x + 8, y + 7, 60, 34).fill('#c2b397');
        }
      }
      world.addChild(blocks);
      world.scale.set(0.72);
      world.position.set(app.screen.width / 2, app.screen.height / 2);
      setReady(true);
    }

    initialize().catch(() => setReady(false));
    return () => {
      disposed = true;
      setReady(false);
      if (app) app.destroy(true, { children: true });
    };
  }, []);

  return (
    <div className="city-viewport" ref={hostRef}>
      {!ready && <div className="viewport-loading">Preparando cenário urbano…</div>}
      <div className="viewport-caption">RIO GRANDE · CENÁRIO DEMONSTRATIVO 2.5D</div>
    </div>
  );
}