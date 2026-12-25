type Point = { x: number; y: number };

export interface DiagramNodeBounds {
  top: number;
  bottom: number;
  center: Point;
  artworkLeft: number;
  artworkRight: number;
}

export function connectionPath(
  source: DiagramNodeBounds,
  target: DiagramNodeBounds,
  skipNode: boolean,
  width: number,
) {
  const horizontal = Math.abs(source.center.y - target.center.y) < 20;
  const forward = horizontal
    ? source.center.x <= target.center.x
    : source.center.y < target.center.y;
  let start: Point;
  let end: Point;
  let controlA: Point;
  let controlB: Point;

  if (source === target) {
    start = { x: source.artworkLeft, y: source.center.y };
    end = { x: source.artworkRight, y: source.center.y };
    controlA = { x: start.x, y: 1 };
    controlB = { x: end.x, y: 1 };
  } else if (horizontal) {
    start = {
      x: forward ? source.artworkRight : source.artworkLeft,
      y: source.center.y,
    };
    end = {
      x: forward ? target.artworkLeft : target.artworkRight,
      y: target.center.y,
    };
    const bendY = skipNode ? 1 : (start.y + end.y) / 2;
    controlA = { x: start.x + (end.x - start.x) / 3, y: bendY };
    controlB = { x: end.x - (end.x - start.x) / 3, y: bendY };
  } else {
    start = { x: source.center.x, y: forward ? source.bottom : source.top };
    end = { x: target.center.x, y: forward ? target.top : target.bottom };
    const bendX = skipNode ? width - 8 : (start.x + end.x) / 2;
    controlA = { x: bendX, y: start.y + (end.y - start.y) / 3 };
    controlB = { x: bendX, y: end.y - (end.y - start.y) / 3 };
  }

  return {
    horizontal,
    d: `M${start.x} ${start.y} C${controlA.x} ${controlA.y} ${controlB.x} ${controlB.y} ${end.x} ${end.y}`,
    pointAt(progress: number): Point {
      const t = Math.max(0, Math.min(1, progress));
      const u = 1 - t;
      const coordinate = (axis: keyof Point) =>
        u ** 3 * start[axis] +
        3 * u ** 2 * t * controlA[axis] +
        3 * u * t ** 2 * controlB[axis] +
        t ** 3 * end[axis];
      return { x: coordinate("x"), y: coordinate("y") };
    },
  };
}
