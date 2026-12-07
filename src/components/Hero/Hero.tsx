import { useEffect, useRef, useState, type PointerEvent, type TouchEvent } from 'react';
import { Link } from 'react-router-dom';
import styles from './Hero.module.css';
import visualStyles from './HeroVisual.module.css';
import HeroVisual, { type Mode } from './HeroVisual';
import NoteSlide from './NoteSlide';
import InteretSlide from './InteretSlide';
import { useHeroMotion } from './useHeroMotion';

const MODES: { id: Mode; label: string; hint: string }[] = [
  {
    id: 'lend',
    label: 'Je prête',
    hint: 'Tu vois chaque remboursement arriver, sans avoir à relancer.',
  },
  {
    id: 'borrow',
    label: 'J’emprunte',
    hint: 'Tu sais toujours ce qu’il reste à rembourser, et pour quand.',
  },
];

/** The hero is a slider: one entry per slide (the label names it for screen readers). */
const SLIDES = ['Un prêt entre proches', 'TilliT Note, 0 €', '0 % d’intérêt'];

/** Time each slide stays on screen while the slider plays on its own. */
const AUTO_MS = 9000;

/** Attributes of a slide: the ones off screen are out of reach of keyboard and readers. */
const slideProps = (index: number, current: number) => ({
  className: `${styles.slide} ${
    index === current ? styles.slideActive : index < current ? styles.slideBefore : ''
  }`,
  role: 'group',
  'aria-roledescription': 'diapositive',
  'aria-label': `${index + 1} sur ${SLIDES.length} : ${SLIDES[index]}`,
  ...(index === current ? {} : { 'aria-hidden': true, inert: '' }),
});

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  // `mode` is the toggle and the colour of the hero (violet when lending, coral when
  // borrowing); `screenMode` follows once the phone has turned around.
  const [mode, setMode] = useState<Mode>('lend');
  const [screenMode, setScreenMode] = useState<Mode>('lend');
  const motion = useHeroMotion(rootRef, visualStyles.scene3d);

  const [slide, setSlide] = useState(0);
  // plays on its own until the visitor takes over; waits while hovered or focused
  const [auto, setAuto] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [paused, setPaused] = useState(false);
  const running = auto && !paused;
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setSlide((s) => (s + 1) % SLIDES.length);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [running, slide]);

  const goTo = (index: number) => {
    setAuto(false);
    setSlide((index + SLIDES.length) % SLIDES.length);
  };

  const pick = (next: Mode) => {
    setAuto(false);
    if (next === mode) return;
    setMode(next);
    motion.current.flip(() => setScreenMode(next));
  };

  // Touch: a horizontal swipe changes slide (not when it starts on a control)
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    const onControl = (e.target as Element).closest('button, a, input');
    swipe.current = e.touches.length === 1 && !onControl ? { x: t.clientX, y: t.clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) goTo(slide + (dx < 0 ? 1 : -1));
  };

  // Second slide: its illustration follows the pointer (the offsets are read by the CSS)
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    el.style.setProperty('--mx', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
    el.style.setProperty('--my', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
  };
  const settle = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.removeProperty('--mx');
    e.currentTarget.style.removeProperty('--my');
  };

  const hint = MODES.find((m) => m.id === mode)!.hint;

  return (
    <section
      className={styles.hero}
      id="top"
      ref={rootRef}
      // the coral stage belongs to the first slide: the others are always violet
      data-mode={slide === 0 ? mode : 'lend'}
      aria-roledescription="carrousel"
      aria-label="À la une"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className={styles.arches} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.glowA}`} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.glowB}`} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.glowC}`} aria-hidden="true" />
      {/* Coral stage of the borrower side: spreads from the phone over the violet one */}
      <div className={styles.coral} aria-hidden="true" />

      <div className={styles.slides}>
        {/* --- Slide 1: the app, from both sides --- */}
        <div {...slideProps(0, slide)}>
          <div className={styles.shell}>
            <div className={styles.content}>
              <p className={styles.eyebrow} data-intro="text">
                L’application française de prêt d’argent
              </p>

              <h1 id="hero-title" className={styles.title}>
                <span className={styles.titleLine} data-intro="text">
                  Un prêt entre proches.
                </span>
                <span className={styles.titleLine} data-intro="text">
                  Clair <span className={styles.accent}>des deux côtés.</span>
                  <svg className={styles.titleSpark} viewBox="0 0 40 40" aria-hidden="true">
                    <path d="M8 6l3 11M20 4l-2 12M30 13l-9 6" />
                  </svg>
                </span>
              </h1>

              <p className={styles.lead} data-intro="text">
                Pour dépanner un ami, aider un proche ou financer un projet. Vous choisissez
                ensemble le montant et les dates, puis vous suivez les remboursements au même
                endroit.
              </p>

              <div className={styles.side} data-intro="text">
                <div
                  className={styles.mode}
                  role="group"
                  aria-label="Voir l’application côté prêteur ou côté emprunteur"
                >
                  <span className={styles.modeThumb} aria-hidden="true" />
                  {MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`${styles.modeBtn} ${mode === m.id ? styles.modeBtnActive : ''}`}
                      aria-pressed={mode === m.id}
                      onClick={() => pick(m.id)}
                    >
                      <svg className={styles.modeCheck} viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M3.5 8.5l3 3 6-7" />
                      </svg>
                      {m.label}
                    </button>
                  ))}
                </div>
                <p className={styles.modeHint} key={mode}>
                  {hint}
                </p>
              </div>

              <div className={styles.actions} data-intro="text">
                <Link className={styles.cta} to="/liste-attente">
                  Être prévenu du lancement
                  <span className={styles.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20">
                      <path d="M6.5 13.5l7-7M7.5 6.5h6v6" />
                    </svg>
                  </span>
                </Link>
              </div>

              <p className={styles.note} data-intro="text">
                Sans intérêt, et l’argent ne passe jamais par TilliT&nbsp;: il va directement de
                l’un à l’autre. TilliT ne garantit pas le remboursement.
              </p>
            </div>

            <HeroVisual mode={screenMode} />
          </div>
        </div>

        {/* --- Slide 2: TilliT Note, the free plan --- */}
        <div {...slideProps(1, slide)} onPointerMove={follow} onPointerLeave={settle}>
          <div className={styles.shell}>
            <NoteSlide active={slide === 1} />
          </div>
        </div>

        {/* --- Slide 3: 0 % interest --- */}
        <div {...slideProps(2, slide)} onPointerMove={follow} onPointerLeave={settle}>
          <div className={styles.shell}>
            <InteretSlide active={slide === 2} />
          </div>
        </div>
      </div>

      {/* --- Slider controls --- */}
      <div className={styles.slider} role="group" aria-label="Changer de diapositive" data-intro="text">
        <button
          type="button"
          className={styles.arrow}
          aria-label="Diapositive précédente"
          onClick={() => goTo(slide - 1)}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12 5l-5 5 5 5" />
          </svg>
        </button>
        {SLIDES.map((label, i) => (
          <button
            key={label}
            type="button"
            className={`${styles.dot} ${i === slide ? styles.dotActive : ''}`}
            aria-label={`Diapositive ${i + 1} : ${label}`}
            aria-current={i === slide ? 'true' : undefined}
            onClick={() => goTo(i)}
          >
            <span className={styles.dotTrack}>
              {/* fills up while the slide plays on its own; full once the visitor chose */}
              <span
                key={`${slide}-${running}`}
                className={`${styles.dotFill} ${i === slide && running ? styles.dotFillRun : ''}`}
              />
            </span>
          </button>
        ))}
        <button
          type="button"
          className={styles.arrow}
          aria-label="Diapositive suivante"
          onClick={() => goTo(slide + 1)}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M8 5l5 5-5 5" />
          </svg>
        </button>
      </div>
    </section>
  );
}
