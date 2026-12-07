import { useEffect, useRef } from 'react';
import { projectTesseract, TESSERACT_SIZE, tesseractEdges } from '../domain/tesseract';

const RESOLUTION = 2;

const paintTesseract = (context, elapsed, ink, accent) => {
  const points = projectTesseract(elapsed);
  const lines = tesseractEdges.map(({ start, end, axis }) => ({
    from: points[start],
    to: points[end],
    axis,
    depth: (points[start].depth + points[end].depth) / 2,
  })).sort((a, b) => a.depth - b.depth);

  context.clearRect(0, 0, TESSERACT_SIZE, TESSERACT_SIZE);
  context.lineCap = 'round';

  for (const { from, to, axis, depth } of lines) {
    const brightness = Math.max(0.3, Math.min(0.96, 0.62 + depth * 0.23));
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.strokeStyle = axis === 3 ? accent : ink;
    context.globalAlpha = brightness * 0.2;
    context.lineWidth = 3.5;
    context.stroke();
    context.globalAlpha = brightness;
    context.lineWidth = axis === 3 ? 1.25 : 1;
    context.stroke();
  }

  context.fillStyle = ink;
  for (const { x, y, depth } of points) {
    context.globalAlpha = depth > 0 ? 0.92 : 0.54;
    context.beginPath();
    context.arc(x, y, depth > 0 ? 1.6 : 1, 0, Math.PI * 2);
    context.fill();
  }
};

export const TesseractLogo = ({ paused, theme }) => {
  const canvas = useRef(null);
  const elapsed = useRef(0);

  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext('2d');
    if (!context) return undefined;

    context.setTransform(RESOLUTION, 0, 0, RESOLUTION, 0, 0);
    let frameId = requestAnimationFrame(startTime => {
      const style = getComputedStyle(element);
      const ink = style.color;
      const accent = style.getPropertyValue('--color-accent').trim() || ink;
      paintTesseract(context, elapsed.current, ink, accent);
      if (paused) return;

      let previousTime = startTime;
      const animate = now => {
        elapsed.current += Math.min(now - previousTime, 40) / 1_000;
        previousTime = now;
        paintTesseract(context, elapsed.current, ink, accent);
        frameId = requestAnimationFrame(animate);
      };
      frameId = requestAnimationFrame(animate);
    });
    return () => cancelAnimationFrame(frameId);
  }, [paused, theme]);

  return (
    <div className="gate-logo size-16 mb-3 sm:size-24 sm:mb-4 relative z-10 text-primary-content" aria-hidden="true">
      <span className="gate-logo-orbit" />
      <canvas ref={canvas} width={TESSERACT_SIZE * RESOLUTION} height={TESSERACT_SIZE * RESOLUTION} className="relative size-full" />
    </div>
  );
};
