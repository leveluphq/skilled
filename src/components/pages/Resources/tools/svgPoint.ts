import * as React from 'react';

/** Where a pointer is, in the units of an SVG's viewBox. */
export const svgPoint = (
  svg: SVGSVGElement,
  event: { clientX: number; clientY: number },
  { width, height }: { width: number; height: number },
) => {
  const box = svg.getBoundingClientRect();
  // The drawing keeps its shape, so there can be a margin on two sides.
  const scale = Math.min(box.width / width, box.height / height) || 1;
  return {
    x: (event.clientX - box.left - (box.width - width * scale) / 2) / scale,
    y: (event.clientY - box.top - (box.height - height * scale) / 2) / scale,
  };
};

/**
 * Keeps the page still while a finger drags something in a drawing, and lets it
 * scroll the rest of the time. The CSS for this, `touch-action`, doesn't work on
 * the parts of an SVG.
 */
export const useStillPage = (svg: React.RefObject<SVGSVGElement>, isDragging: () => boolean) => {
  const check = React.useRef(isDragging);
  check.current = isDragging;
  React.useEffect(() => {
    const element = svg.current!;
    const hold = (event: TouchEvent) => {
      if (check.current() && event.cancelable) event.preventDefault();
    };
    element.addEventListener('touchmove', hold, { passive: false });
    return () => element.removeEventListener('touchmove', hold);
  }, []);
};
