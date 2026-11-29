/** Original blocky landscape backdrop: sky, pixel clouds, stepped hills, voxel trees. */
export function Backdrop() {
  // stepped hill profile (x in blocks of 20px, height in blocks)
  const far = [6, 6, 7, 8, 8, 9, 9, 8, 7, 7, 6, 6, 7, 8, 9, 10, 10, 9, 8, 8, 7, 7, 8, 9, 9, 8, 7, 6, 6, 7, 8, 8, 9, 9, 8, 7, 6, 6, 7, 8, 9, 9, 8, 7, 7, 6, 6, 7];
  const near = [3, 3, 4, 4, 5, 5, 5, 4, 4, 3, 3, 3, 4, 5, 6, 6, 5, 5, 4, 4, 3, 3, 4, 4, 5, 6, 6, 6, 5, 4, 4, 3, 3, 4, 5, 5, 4, 4, 3, 3, 4, 5, 6, 5, 4, 4, 3, 3];
  const B = 20;
  const H = 400;
  const trees = [3, 9, 17, 24, 31, 38, 44];
  const clouds = [
    { x: 80, y: 60, w: 7 },
    { x: 420, y: 30, w: 9 },
    { x: 760, y: 80, w: 6 },
    { x: 1040, y: 40, w: 8 },
  ];
  return (
    <div className="backdrop" aria-hidden="true">
      <svg className="backdrop-svg" viewBox={`0 0 ${far.length * B} ${H}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges">
        {clouds.map((c, i) => (
          <g key={i} className="cloud">
            <rect x={c.x} y={c.y} width={c.w * B} height={B} />
            <rect x={c.x + B} y={c.y - B} width={(c.w - 3) * B} height={B} />
            <rect x={c.x + 2 * B} y={c.y + B} width={(c.w - 2) * B} height={B} />
          </g>
        ))}
        {far.map((h, i) => (
          <rect key={`f${i}`} className="hill-far" x={i * B} y={H - h * B} width={B} height={h * B} />
        ))}
        {trees.map((t, i) => {
          const base = H - near[t] * B;
          return (
            <g key={`t${i}`}>
              <rect className="trunk" x={t * B + 4} y={base - 3 * B} width={12} height={3 * B} />
              <rect className="leaves" x={t * B - B} y={base - 6 * B} width={3 * B} height={3 * B} />
              <rect className="leaves-dark" x={t * B - B} y={base - 4 * B} width={3 * B} height={B / 2} />
              <rect className="leaves" x={t * B} y={base - 7 * B} width={B} height={B} />
            </g>
          );
        })}
        {near.map((h, i) => (
          <g key={`n${i}`}>
            <rect className="dirt" x={i * B} y={H - h * B} width={B} height={h * B} />
            <rect className="grass" x={i * B} y={H - h * B} width={B} height={B / 2} />
            <rect className="grass-dark" x={i * B + (i % 3) * 5} y={H - h * B + B / 2} width={5} height={5} />
          </g>
        ))}
      </svg>
    </div>
  );
}
