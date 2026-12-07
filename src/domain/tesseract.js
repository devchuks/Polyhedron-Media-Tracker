export const TESSERACT_SIZE = 104;

const vertices = Array.from({ length: 16 }, (_, index) =>
  Array.from({ length: 4 }, (_, axis) => index & (1 << axis) ? 1 : -1));

export const tesseractEdges = vertices.flatMap((vertex, index) =>
  vertex.flatMap((coordinate, axis) => coordinate < 0 ? [{ start: index, end: index | (1 << axis), axis }] : []));

export const projectTesseract = elapsed => {
  const rotations = [
    [0, 3, 0.53 + elapsed * 0.68],
    [1, 3, -0.31 + elapsed * 0.37],
    [1, 2, 0.19 - elapsed * 0.25],
    [0, 2, 0.61 + elapsed * 0.17],
  ].map(([a, b, angle]) => [a, b, Math.cos(angle), Math.sin(angle)]);

  return vertices.map(vertex => {
    const rotated = [...vertex];
    for (const [a, b, cosine, sine] of rotations) {
      const first = rotated[a];
      const second = rotated[b];
      rotated[a] = first * cosine - second * sine;
      rotated[b] = first * sine + second * cosine;
    }

    // Project from four dimensions into 3D, then apply the camera perspective.
    const [x, y, z, w] = rotated;
    const perspective4D = 3.4 / (4.35 - w);
    const projectedZ = z * perspective4D;
    const perspective3D = 4.7 / (5.8 - projectedZ);
    const screenScale = 29 * perspective4D * perspective3D;

    return {
      x: TESSERACT_SIZE / 2 + x * screenScale,
      y: TESSERACT_SIZE / 2 - y * screenScale,
      depth: projectedZ + w * 0.45,
    };
  });
};
