import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import type { Scene3D } from '../Hero/scene3d';

type Options = {
  /** class of the transparent WebGL canvas added to the block */
  canvasClass: string;
  /** class added to the block once the 3D is live (the CSS hides the SVG fallbacks with it) */
  readyClass: string;
  /** halo behind the objects (default true); false on light backgrounds */
  glow?: boolean;
};

/**
 * Floating 3D objects (Three.js) on a block holding [data-anchor] boxes.
 * Three.js is only loaded when the block comes near the window, the objects pop in,
 * follow the pointer a little (mouse only), and everything is freed on unmount.
 * No WebGL, offline or "save data": the SVG fallbacks inside the anchors stay visible.
 */
export function useScene3D(ref: RefObject<HTMLElement>, { canvasClass, readyClass, glow = true }: Options) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;
    if (saveData || !('IntersectionObserver' in window)) return;
    // nothing to anchor: Three.js is not even loaded
    if (!el.querySelector('[data-anchor]')) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = window.matchMedia('(hover: hover)').matches;
    let disposed = false;
    let scene: Scene3D | null = null;
    const tweens: gsap.core.Tween[] = [];

    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    const onMove = (e: PointerEvent) => {
      if (!scene) return;
      const r = el.getBoundingClientRect();
      scene.setPointer(
        clamp(((e.clientX - r.left) / r.width) * 2 - 1),
        clamp(((e.clientY - r.top) / r.height) * 2 - 1),
      );
    };

    async function load() {
      try {
        const { createScene } = await import('../Hero/scene3d');
        if (disposed) return;
        const sc = createScene(el!, { reducedMotion: reduced, canvasClass, glow });
        if (!sc) return;
        scene = sc;
        el!.classList.add(readyClass);
        if (reduced) sc.showAll();
        else
          sc.items.forEach((it, i) =>
            tweens.push(
              gsap.to(it, { reveal: 1, duration: 0.9, delay: 0.1 + i * 0.16, ease: 'back.out(1.7)', onUpdate: sc.render }),
            ),
          );
        if (mouse && !reduced) window.addEventListener('pointermove', onMove, { passive: true });
      } catch (err) {
        console.warn('3D désactivée :', err instanceof Error ? err.message : err);
      }
    }

    // no WebGL work for a block the visitor never scrolls to
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        load();
      },
      { rootMargin: '150px 0px' },
    );
    io.observe(el);

    return () => {
      disposed = true;
      io.disconnect();
      tweens.forEach((t) => t.kill());
      window.removeEventListener('pointermove', onMove);
      scene?.dispose();
      el.classList.remove(readyClass);
    };
  }, [ref, canvasClass, readyClass, glow]);
}
