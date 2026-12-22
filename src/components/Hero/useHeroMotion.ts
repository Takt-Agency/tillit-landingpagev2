// Motion of the hero: opening sequence, idle life of the mascot and the phone,
// pointer parallax, phone flip when the side changes, and the lazily loaded Three.js layer.
// Ported from the waiting list page (waiting list/js/app.js).
import { useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import type { Scene3D } from './scene3d';

export type HeroMotion = {
  /** Turns the phone around; `onHalf` runs when it is edge-on (swap the screen there). */
  flip(onHalf: () => void): void;
};

const STATIC: HeroMotion = { flip: (onHalf) => onHalf() };

/** The mascot stands: it breathes, sways and squashes from its feet. */
const FEET = '52% 96%';

export function useHeroMotion(rootRef: RefObject<HTMLElement>, canvasClass: string) {
  const api = useRef<HeroMotion>(STATIC);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const $ = (s: string) => root.querySelector<HTMLElement>(s);
    const visual = $('[data-hero="visual"]');
    const pivot = $('[data-intro="phone"]');
    const spin = $('[data-hero="spin"]');
    const phone = $('[data-hero="phone"]');
    const rig = $('[data-intro="mascot"]');
    const body = $('[data-hero="body"]');
    const lids = { l: $('[data-hero="lid-l"]'), r: $('[data-hero="lid-r"]') };
    if (!visual || !pivot || !spin || !phone || !rig || !body || !lids.l || !lids.r) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;

    let disposed = false;
    let scene: Scene3D | null = null;
    let floatsShown = reduced;
    // animations that keep being created after the opening (killed by hand on cleanup)
    let blinkCall: gsap.core.Tween | null = null;
    let flipTl: gsap.core.Timeline | null = null;
    let removePointer = () => {};

    // ---------------------------------------------------------------------
    // Three.js layer (loaded after the page, optional)
    // ---------------------------------------------------------------------
    function revealFloats() {
      const s = scene;
      if (!s) return;
      if (reduced) {
        s.showAll();
        return;
      }
      s.items.forEach((it, i) =>
        gsap.to(it, { reveal: 1, duration: 0.9, delay: i * 0.14, ease: 'back.out(1.7)', onUpdate: s.render }),
      );
    }

    async function load3D() {
      if (saveData || disposed) return;
      // no floating object in the visual: Three.js is not even loaded
      if (!visual?.querySelector('[data-anchor]')) return;
      try {
        const { createScene } = await import('./scene3d');
        if (disposed) return;
        const s = createScene(visual!, { reducedMotion: reduced, canvasClass });
        if (!s) return;
        scene = s;
        visual!.setAttribute('data-has-3d', '');
        if (floatsShown) revealFloats();
      } catch (err) {
        // offline / no WebGL: the SVG versions stay in place
        console.warn('3D désactivée :', err instanceof Error ? err.message : err);
      }
    }

    // ---------------------------------------------------------------------
    // Mascot: blink, wink
    // ---------------------------------------------------------------------
    function blink(which: ('l' | 'r')[] = ['l', 'r'], hold = 0.05) {
      const els = which.map((k) => lids[k]);
      return gsap
        .timeline()
        .to(els, { scaleY: 1, duration: 0.07, ease: 'power2.in' })
        .to(els, { scaleY: 0, duration: 0.13, ease: 'power2.out' }, `+=${hold}`);
    }

    function scheduleBlinks() {
      blinkCall = gsap.delayedCall(2.4 + Math.random() * 3.6, () => {
        if (disposed) return;
        const tl = blink();
        if (Math.random() < 0.25) tl.add(blink(), '+=0.12'); // occasional double blink
        scheduleBlinks();
      });
    }

    // Everything created inside the context is reverted on cleanup (React StrictMode
    // mounts twice in development: the first opening must leave no trace).
    const ctx = gsap.context(() => {}, root);

    function startIdle() {
      // phone: soft float + gentle sway on Y
      gsap.to(pivot, { y: -9, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to(pivot, { rotationY: 3.5, duration: 6.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      // mascot: breathing (scale from the feet) + a slight sway
      gsap.to(body, {
        scaleY: 1.014, scaleX: 0.995, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1,
        transformOrigin: FEET,
      });
      // the sway starts from where the opening left the body (rotation 0): no snap to one side
      gsap.to(body, { rotation: 0.9, duration: 2.3, ease: 'sine.inOut', transformOrigin: FEET });
      gsap.fromTo(body, { rotation: 0.9 }, {
        rotation: -0.8, duration: 4.6, delay: 2.3, ease: 'sine.inOut', yoyo: true, repeat: -1,
        immediateRender: false, transformOrigin: FEET,
      });
      scheduleBlinks();
    }

    // Pointer parallax (phone, mascot, 3D objects) — returns smoothly to rest
    function startPointer() {
      if (!window.matchMedia('(hover: hover)').matches) return;
      const phoneRY = gsap.quickTo(phone, 'rotationY', { duration: 0.9, ease: 'power3.out' });
      const phoneRX = gsap.quickTo(phone, 'rotationX', { duration: 0.9, ease: 'power3.out' });
      const rigX = gsap.quickTo(rig, 'x', { duration: 1.1, ease: 'power3.out' });
      const rigR = gsap.quickTo(rig, 'rotation', { duration: 1.1, ease: 'power3.out' });
      const move = (nx: number, ny: number) => {
        phoneRY(-16 + nx * 7);
        phoneRX(6 - ny * 5);
        rigX(nx * 9);
        rigR(nx * 2.4);
        scene?.setPointer(nx, ny);
      };
      const onMove = (e: PointerEvent) =>
        move((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
      const onLeave = () => move(0, 0);
      root!.addEventListener('pointermove', onMove);
      root!.addEventListener('pointerleave', onLeave);
      removePointer = () => {
        root!.removeEventListener('pointermove', onMove);
        root!.removeEventListener('pointerleave', onLeave);
      };
    }

    function afterIntro() {
      if (disposed) return;
      ctx.add(() => {
        startIdle();
        startPointer();
      });
    }

    // ---------------------------------------------------------------------
    // Opening sequence
    // ---------------------------------------------------------------------
    function intro() {
      // the lighter hero has no floating object nor sticker: only animate what is there
      const has = (key: string) => Boolean(root!.querySelector(`[data-intro="${key}"]`));
      gsap.set('[data-intro]', { autoAlpha: 0 });
      gsap.set(phone, { rotationZ: 5, rotationY: -16, rotationX: 6 });
      gsap.set([lids.l, lids.r], { scaleY: 0 });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: afterIntro });

      tl.to('[data-intro="text"]', { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07, startAt: { y: 22 } }, 0.2)
        .to('[data-intro="orbit"]', { autoAlpha: 1, scale: 1, duration: 1.4, startAt: { scale: 0.86, transformOrigin: '50% 50%' } }, 0.35)
        // the mascot jumps in from below and lands on its feet
        .set(rig, { autoAlpha: 1, y: '120%', x: '-18%' }, 0.6)
        .to(rig, { y: '-16%', x: '-6%', duration: 0.5, ease: 'power2.out' }, 0.6)
        .to(rig, { y: '0%', x: '0%', duration: 0.38, ease: 'power2.in' }, 1.1)
        .to('[data-intro="seat"]', { autoAlpha: 1, scale: 1, duration: 0.35, startAt: { scale: 0.4 } }, 1.25)
        .to(body, { scaleY: 0.9, scaleX: 1.07, duration: 0.12, ease: 'power2.out', transformOrigin: FEET }, 1.47)
        .to(body, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' }, 1.59)
        // the phone turns into place (opacity is quick: a translucent element flattens its 3D children)
        .to(pivot, { autoAlpha: 1, duration: 0.35, ease: 'power1.out' }, 0.95)
        .to(pivot, {
          x: 0, z: 0, rotationY: 0, rotationX: 0, duration: 1.4,
          startAt: { x: 140, z: -260, rotationY: -70, rotationX: 12 },
        }, 0.95)
        // hello: wink + cheerful wiggle while the floating objects pop in
        .add(() => void blink(['r'], 0.32), 1.85)
        .to(body, { rotation: -5, duration: 0.22, ease: 'power2.out', transformOrigin: FEET }, 1.85)
        .to(body, { rotation: 3.5, duration: 0.3, ease: 'power2.inOut' }, 2.07)
        .to(body, { rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' }, 2.37)
        .add(() => {
          floatsShown = true;
          revealFloats();
        }, 1.8)
        // the cards come out of the screen one after another
        .to('[data-intro="card"]', {
          autoAlpha: 1, scale: 1, y: 0, duration: 0.7, stagger: 0.18, ease: 'back.out(1.9)',
          startAt: { scale: 0.55, y: 24 }, clearProps: 'transform',
        }, 2.15);
      if (has('spark'))
        tl.to('[data-intro="spark"]', { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.12, ease: 'back.out(2)', startAt: { scale: 0.3, transformOrigin: '50% 50%' } }, 1.9);
      if (has('float'))
        tl.to('[data-intro="float"]', { autoAlpha: 1, scale: 1, duration: 0.8, stagger: 0.14, ease: 'back.out(1.7)', startAt: { scale: 0.4 } }, 1.8);
      if (has('sticker'))
        tl.to('[data-intro="sticker"]', { autoAlpha: 1, scale: 1, rotation: 8, duration: 0.6, ease: 'back.out(2.2)', startAt: { scale: 0.5, rotation: 22 } }, 3.0);
    }

    if (!reduced) {
      // keep real time: on a slow device the intro may drop frames but still ends on time
      gsap.ticker.lagSmoothing(0);
      ctx.add(intro);

      api.current = {
        flip(onHalf) {
          if (disposed) return;
          flipTl?.kill();
          flipTl = gsap
            .timeline()
            .to(spin, { rotationY: 90, duration: 0.3, ease: 'power2.in' })
            .add(onHalf)
            // edge-on, the phone looks the same from both sides: carry on from the other one
            .set(spin, { rotationY: -90 })
            .to(spin, { rotationY: 0, duration: 0.65, ease: 'back.out(1.5)' })
            // the mascot notices
            .to(rig, { y: '-5%', duration: 0.18, ease: 'power2.out' }, 0.05)
            .to(rig, { y: '0%', duration: 0.26, ease: 'power2.in' }, 0.23)
            .add(() => void blink(), 0.32);
        },
      };
    }

    // load the 3D layer once the page has painted
    const hasIdle = 'requestIdleCallback' in window;
    const idleId = hasIdle
      ? window.requestIdleCallback(() => void load3D(), { timeout: 1200 })
      : window.setTimeout(() => void load3D(), 300);

    return () => {
      disposed = true;
      api.current = STATIC;
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      removePointer();
      blinkCall?.kill();
      flipTl?.kill();
      if (scene) gsap.killTweensOf(scene.items);
      gsap.killTweensOf([spin, rig, body, lids.l, lids.r]);
      gsap.set([spin, rig, lids.l, lids.r], { clearProps: 'all' });
      ctx.revert();
      scene?.dispose();
      visual.removeAttribute('data-has-3d');
    };
  }, [rootRef, canvasClass]);

  return api;
}
