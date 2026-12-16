export function createReportPlot(shares: readonly (number | null)[]) {
  const step = 592 / Math.max(1, shares.length - 1);
  const start = shares.length === 1 ? 300 : 4;
  const points = shares.map((share, index) =>
    share === null ? null : { x: start + index * step, y: 112 - share * 104 },
  );
  const path = points
    .map((point, index) => {
      const command = points[index - 1] ? 'L' : 'M';

      return point ? `${command}${point.x},${point.y}` : '';
    })
    .join(' ');
  const markers = points.filter(
    (point, index) =>
      point !== null && (points.length <= 7 || (!points[index - 1] && !points[index + 1])),
  );

  return { path, markers };
}
