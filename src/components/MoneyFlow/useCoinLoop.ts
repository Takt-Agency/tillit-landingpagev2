import { useEffect, type RefObject } from 'react';

/** Time of one full turn: the euro goes out during the first half, comes back during the second. */
const TURN_MS = 7000;
/** Width of the 600 x 360 frame the loop is drawn in. */
const FRAME_W = 600;

export type Leg = {
  path: RefObject<SVGPathElement | null>;
  coin: RefObject<SVGGElement | null>;
  label: RefObject<HTMLElement | null>;
};

const smooth = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};

/**
 * Moves one euro around the loop. Each label is a badge on its line: the euro goes in one side
 * and comes out the other, and the badge lights up (data-active) while the euro is inside.
 */
export function useCoinLoop(diagram: RefObject<HTMLElement | null>, legs: Leg[], active: boolean) {
  useEffect(() => {
    const root = diagram.current;
    if (!active || !root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let visible = true;
    const start = performance.now();

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;

      const box = root.getBoundingClientRect();
      if (box.width === 0) return;
      const k = FRAME_W / box.width;
      const turn = ((now - start) % TURN_MS) / TURN_MS;

      legs.forEach((leg, i) => {
        const path = leg.path.current;
        const coin = leg.coin.current;
        const label = leg.label.current;
        if (!path || !coin || !label) return;

        // each leg owns half of the turn
        const t = turn * 2 - i;
        const moving = t >= 0 && t < 1;
        let inside = false;

        if (moving) {
          const pt = path.getPointAtLength(path.getTotalLength() * t);
          coin.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
          // fade in when leaving one person, fade out when reaching the other
          coin.style.opacity = String(Math.min(smooth(t / 0.06), smooth((1 - t) / 0.06)));

          const r = label.getBoundingClientRect();
          const x = box.left + pt.x / k;
          const y = box.top + pt.y / k;
          inside = x > r.left && x < r.right && y > r.top && y < r.bottom;
        } else {
          coin.style.opacity = '0';
        }

        if (inside !== label.hasAttribute('data-active')) label.toggleAttribute('data-active', inside);
      });
    };

    // no work while the diagram is off screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(root);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
    // the legs are refs, stable for the life of the section
  }, [active, diagram]);
}
