import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

type TrailPoint = {
  id: number;
  x: number;
  y: number;
};

export function CursorTrail() {
  const [points, setPoints] = useState<TrailPoint[]>([]);

  useEffect(() => {
    let id = 0;
    const onPointerMove = (event: PointerEvent) => {
      const point = { id: id++, x: event.clientX, y: event.clientY };
      setPoints((current) => [...current.slice(-14), point]);
      window.setTimeout(() => {
        setPoints((current) => current.filter((item) => item.id !== point.id));
      }, 580);
    };

    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  return (
    <div className="cursor-trail" aria-hidden="true">
      {points.map((point, index) => (
        <span
          key={point.id}
          style={{
            left: point.x,
            top: point.y,
            "--trail-scale": 1 + index * 0.05,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
