// Motion of the waiting list page: opening sequence, idle life of the mascot and the phone,
// pointer parallax, notification feed, and the lazily loaded Three.js layer.
// Ported from the waiting list page (Tillit-waitinglist/js/app.js).
import { useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import type { Scene3D } from '../Hero/scene3d';

export type SignInMotion = {
  /** Small celebration when someone signs up: the mascot hops and blinks. */
  celebrate(): void;
};

const STATIC: SignInMotion = { celebrate: () => {} };

/** The mascot sits: it breathes and nods from the seat, and squashes from lower down when it lands. */
const SEAT = '54% 78%';
const LANDING = '54% 92%';

// The awkward reminders TilliT will make unnecessary
const MESSAGES = [
  { name: 'Thomas', color: '#3f8fe0', time: 'Hier', text: 'Tu me rembourses quand ?' },
  { name: 'Emma', color: '#8b63e8', time: 'il y a 4 h', text: 'Tu me dois encore 50 € non ?' },
  { name: 'Lucas', color: '#ef8068', time: 'il y a 2 h', text: 'Tu peux me faire le virement stp ? 🙏' },
  { name: 'Nina', color: '#1e8a4c', time: 'À l’instant', text: 'Rembourse-moi les 300 € que je t’ai prêtés' },
  { name: 'Sarah', color: '#e0559a', time: 'À l’instant', text: 'Petit rappel pour le resto de samedi 😅' },
];
const MAX_CARDS = 3;
const AGES = ['À l’instant', 'il y a 2 min', 'il y a 5 min', 'il y a 9 min'];

/** `s` is the CSS module of the page: the elements are found and built with its class names. */
export function useSignInMotion(rootRef: RefObject<HTMLElement>, s: Record<string, string>) {
  const api = useRef<SignInMotion>(STATIC);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = (name: string, el: ParentNode = root) =>
      el.querySelector<HTMLElement>(`.${CSS.escape(s[name])}`);
    const visual = root.querySelector<HTMLElement>('[data-signin="visual"]');
    const list = root.querySelector<HTMLElement>('[data-feed="list"]');
    const countEl = root.querySelector<HTMLElement>('[data-feed="count"]');
    const feed = list?.closest<HTMLElement>(`.${CSS.escape(s.feed)}`) ?? null;
    const lockDate = q('lock-date');
    const lockTime = q('lock-time');
    const pivot = q('phone-pivot');
    const phone = q('phone');
    const rig = q('mascot-rig');
    const body = q('mascot-body');
    const eyeL = q('eye-l');
    const eyeR = q('eye-r');
    const lids = { l: eyeL && q('lid', eyeL), r: eyeR && q('lid', eyeR) };
    if (!visual || !list || !pivot || !phone || !rig || !body || !lids.l || !lids.r) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;

    let disposed = false;
    let scene: Scene3D | null = null;
    let floatsShown = reduced;
    // animations that keep being created after the opening (killed by hand on cleanup)
    let blinkCall: gsap.core.Tween | null = null;
    let feedCall: gsap.core.Tween | null = null;
    let partyTl: gsap.core.Timeline | null = null;
    let removePointer = () => {};
    let clockId = 0;

    // ---------------------------------------------------------------------
    // Lock screen: the visitor's current date and time, refreshed every minute
    // ---------------------------------------------------------------------
    const dateFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    function updateClock() {
      if (disposed) return;
      const now = new Date();
      if (lockDate) {
        const d = dateFmt.format(now); // « mardi 12 mars »
        lockDate.textContent = d.charAt(0).toUpperCase() + d.slice(1);
      }
      if (lockTime) lockTime.textContent = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
      // next tick right after the minute changes
      clockId = window.setTimeout(updateClock, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50);
    }
    updateClock();

    // ---------------------------------------------------------------------
    // Notification feed
    // ---------------------------------------------------------------------
    let next = 0;
    const cards = () => [...list.querySelectorAll<HTMLElement>(`.${CSS.escape(s.bubble)}`)];

    function card(m: (typeof MESSAGES)[number]) {
      const li = document.createElement('li');
      li.className = s.bubble;
      const av = document.createElement('span');
      av.className = s.avatar;
      av.style.setProperty('--c', m.color);
      av.textContent = m.name[0];
      const badge = document.createElement('span');
      badge.className = s['app-badge'];
      av.append(badge);
      const bodyEl = document.createElement('div');
      bodyEl.className = s['bubble-body'];
      const head = document.createElement('p');
      head.className = s['bubble-head'];
      const b = document.createElement('b');
      b.textContent = m.name;
      const t = document.createElement('span');
      t.textContent = m.time;
      head.append(b, t);
      const txt = document.createElement('p');
      txt.className = s['bubble-text'];
      // amounts stand out (built with text nodes: no HTML injection)
      m.text.split(/(\d+\s?€)/).forEach((part, i) => {
        if (!part) return;
        if (i % 2) {
          const strong = document.createElement('strong');
          strong.textContent = part;
          txt.append(strong);
        } else txt.append(part);
      });
      bodyEl.append(head, txt);
      li.append(av, bodyEl);
      return li;
    }

    /** Adds the next message on top; older cards slide down (FLIP on layout offsets). */
    function pushMessage(animate: boolean) {
      if (disposed) return;
      const m = { ...MESSAGES[next % MESSAGES.length] };
      const live = next >= 3; // after the first three, messages arrive "now" and then age
      if (live) m.time = AGES[0];
      next++;
      const old = cards();
      // older live messages get older
      old.forEach((c) => {
        if (c.dataset.age === undefined) return;
        const age = Math.min(AGES.length - 1, Number(c.dataset.age) + 1);
        c.dataset.age = String(age);
        const when = c.querySelector(`.${CSS.escape(s['bubble-head'])} span`);
        if (when) when.textContent = AGES[age];
      });
      const li = card(m);
      if (live) li.dataset.age = '0';
      if (countEl) countEl.textContent = String(next); // messages received so far
      // the "older notifications" stack only makes sense once a card has been pushed out
      feed?.classList.toggle(s['has-older'], next > MAX_CARDS);
      if (!animate) {
        list!.prepend(li);
        old.slice(MAX_CARDS - 1).forEach((c) => c.remove());
        return;
      }
      li.classList.add(s['is-new']);
      li.addEventListener('animationend', () => li.classList.remove(s['is-new']), { once: true });
      const before = old.map((c) => c.offsetTop);
      const leaving = old.slice(MAX_CARDS - 1);
      list!.prepend(li);
      // the oldest card leaves (pinned where it was: in a grid, an absolute item would jump to the top)
      leaving.forEach((c) => {
        c.style.position = 'absolute';
        c.style.top = `${before[old.indexOf(c)]}px`;
        c.style.left = c.style.right = '0';
        gsap.to(c, { autoAlpha: 0, y: 14, scale: 0.96, duration: 0.45, ease: 'power2.in', onComplete: () => c.remove() });
      });
      old.forEach((c, i) => {
        if (leaving.includes(c)) return;
        gsap.fromTo(c, { y: before[i] - c.offsetTop }, { y: 0, duration: 0.7, ease: 'power3.out' });
      });
      gsap.fromTo(
        li,
        { autoAlpha: 0, y: -18, scale: 0.94, transformOrigin: '50% 0%' },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.6)' },
      );
    }

    function feedLoop() {
      if (disposed) return;
      if (!document.hidden) pushMessage(true);
      feedCall = gsap.delayedCall(4.6, feedLoop);
    }

    // ---------------------------------------------------------------------
    // Three.js layer (loaded after the page, optional)
    // ---------------------------------------------------------------------
    function revealFloats() {
      const sc = scene;
      if (!sc) return;
      if (reduced) {
        sc.showAll();
        return;
      }
      sc.items.forEach((it, i) =>
        gsap.to(it, { reveal: 1, duration: 0.9, delay: i * 0.14, ease: 'back.out(1.7)', onUpdate: sc.render }),
      );
    }

    async function load3D() {
      if (saveData || disposed) return;
      try {
        const { createScene } = await import('../Hero/scene3d');
        if (disposed) return;
        const sc = createScene(visual!, { reducedMotion: reduced, canvasClass: s.scene3d });
        if (!sc) return;
        scene = sc;
        visual!.classList.add(s['has-3d']);
        if (floatsShown) revealFloats();
      } catch (err) {
        // offline / no WebGL: the SVG versions stay in place
        console.warn('3D désactivée :', err instanceof Error ? err.message : err);
      }
    }

    // ---------------------------------------------------------------------
    // Mascot: blink, wink, breathe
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
      // mascot: breathing (scale from the seat) + small head movements
      gsap.to(body, {
        scaleY: 1.016, scaleX: 0.994, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1,
        transformOrigin: SEAT,
      });
      // the sway starts from where the intro left the body (rotation 0): no snap to -1.1°
      gsap.to(body, {
        rotation: 1.3, duration: 2.3, ease: 'sine.inOut', transformOrigin: SEAT,
        onComplete: () => {
          if (disposed) return;
          ctx.add(() => gsap.to(body, { rotation: -1.1, duration: 4.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
        },
      });
      scheduleBlinks();
      // new reminders keep coming in
      feedCall = gsap.delayedCall(3.5, feedLoop);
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
      gsap.set('[data-intro]', { autoAlpha: 0 });
      gsap.set(phone, { rotationZ: 5, rotationY: -16, rotationX: 6 });
      gsap.set([lids.l, lids.r], { scaleY: 0 });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: afterIntro });

      tl.to('[data-intro="text"]', { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07, startAt: { y: 22 } }, 0.35)
        .to('[data-intro="orbit"]', { autoAlpha: 1, scale: 1, duration: 1.4, startAt: { scale: 0.86, transformOrigin: '50% 50%' } }, 0.5)
        // bench first, then the mascot jumps in from below and lands on it
        .to('[data-intro="bench"]', { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.6)', startAt: { y: 30, scale: 0.92 } }, 0.55)
        .set(rig, { autoAlpha: 1, y: '120%', x: '-18%' }, 0.75)
        .to(rig, { y: '-22%', x: '-6%', duration: 0.5, ease: 'power2.out' }, 0.75)
        .to(rig, { y: '0%', x: '0%', duration: 0.38, ease: 'power2.in' }, 1.25)
        .to('[data-intro="seat"]', { autoAlpha: 1, scale: 1, duration: 0.35, startAt: { scale: 0.4 } }, 1.4)
        // landing squash on the rig (pivot at the feet), so the body's own pivot never
        // changes while it is still scaled (that shift made the mascot jump a little)
        .to(rig, { scaleY: 0.9, scaleX: 1.07, duration: 0.12, ease: 'power2.out', transformOrigin: LANDING }, 1.62)
        .to(rig, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' }, 1.74)
        .set(rig, { transformOrigin: '50% 50%' }, 2.46)
        // the phone turns into place
        .to(pivot, {
          autoAlpha: 1, x: 0, z: 0, rotationY: 0, rotationX: 0, duration: 1.4,
          startAt: { x: 140, z: -260, rotationY: -70, rotationX: 12 },
        }, 1.1)
        // hello: wink + cheerful wiggle while the floating objects pop in
        .add(() => void blink(['r'], 0.32), 2.0)
        .to(body, { rotation: -6, duration: 0.22, ease: 'power2.out', transformOrigin: SEAT }, 2.0)
        .to(body, { rotation: 4, duration: 0.3, ease: 'power2.inOut' }, 2.22)
        .to(body, { rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' }, 2.52)
        .to('[data-intro="spark"]', { autoAlpha: 1, scale: 1, duration: 0.5, stagger: 0.12, ease: 'back.out(2)', startAt: { scale: 0.3, transformOrigin: '50% 50%' } }, 2.05)
        .add(() => {
          floatsShown = true;
          revealFloats();
        }, 1.95)
        .to('[data-intro="float"]', { autoAlpha: 1, scale: 1, duration: 0.8, stagger: 0.14, ease: 'back.out(1.7)', startAt: { scale: 0.4 } }, 1.95)
        // reminders arrive one after another
        .add(() => pushMessage(true), 2.25)
        .add(() => pushMessage(true), 2.75)
        .add(() => pushMessage(true), 3.25)
        .to('[data-intro="sticker"]', { autoAlpha: 1, scale: 1, rotation: 8, duration: 0.6, ease: 'back.out(2.2)', startAt: { scale: 0.5, rotation: 22 } }, 3.7);
    }

    if (reduced) {
      // no motion: the three first reminders are simply there
      for (let i = 0; i < MAX_CARDS; i++) pushMessage(false);
    } else {
      // keep real time: on a slow device the intro may drop frames but still ends on time
      gsap.ticker.lagSmoothing(0);
      ctx.add(intro);

      api.current = {
        celebrate() {
          if (disposed) return;
          partyTl?.kill();
          partyTl = gsap
            .timeline()
            .to(rig, { y: '-10%', duration: 0.25, ease: 'power2.out' })
            .to(rig, { y: '0%', duration: 0.3, ease: 'power2.in' })
            .add(() => void blink(['l', 'r'], 0.1));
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
      window.clearTimeout(clockId);
      feed?.classList.remove(s['has-older']);
      if (countEl) countEl.textContent = '';
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      removePointer();
      blinkCall?.kill();
      feedCall?.kill();
      partyTl?.kill();
      if (scene) gsap.killTweensOf(scene.items);
      gsap.killTweensOf([rig, body, lids.l, lids.r, ...cards()]);
      gsap.set([rig, lids.l, lids.r], { clearProps: 'all' });
      ctx.revert();
      list.textContent = '';
      scene?.dispose();
      visual.classList.remove(s['has-3d']);
    };
  }, [rootRef, s]);

  return api;
}
