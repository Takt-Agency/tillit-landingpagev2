import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './Hero.module.css';
import visualStyles from './HeroVisual.module.css';
import HeroVisual, { type Mode } from './HeroVisual';
import { useHeroMotion } from './useHeroMotion';

const MODES: { id: Mode; label: string }[] = [
  { id: 'lend', label: 'Je prête' },
  { id: 'borrow', label: 'J’emprunte' },
];

/** The "i" next to the cap: a bubble over the text (the block does not move). Closes on Escape or a click elsewhere. */
function CapInfo() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <span className={styles.info} ref={ref}>
      <button
        type="button"
        className={styles.infoBtn}
        aria-expanded={open}
        aria-controls="hero-cap-info"
        aria-label="Informations sur le plafond"
        onClick={() => setOpen((v) => !v)}
      >
        i
      </button>
      <span id="hero-cap-info" className={styles.infoBubble} role="note" hidden={!open}>
        Les prêts de plus de 1&nbsp;500&nbsp;€ ne sont pas pris en charge. Au-delà de ce montant, il faut un écrit
        pour prouver le prêt. tillit ne remplace pas cet écrit.
      </span>
    </span>
  );
}

type Props = {
  /** the side of the loan the home page is read from (shared with the examples and the demo) */
  role: Mode;
  onRole: (role: Mode) => void;
};

export default function Hero({ role, onRole }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  // the stage takes the colour of the side at once; the phone follows once it has turned around
  const [screenMode, setScreenMode] = useState<Mode>(role);
  const motion = useHeroMotion(rootRef, visualStyles.scene3d);

  // the side can also change from another section (examples, demo): the phone follows
  useEffect(() => {
    if (role === screenMode) return;
    motion.current.flip(() => setScreenMode(role));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  return (
    <section className={styles.hero} id="top" ref={rootRef} data-mode={role} aria-labelledby="hero-title">
      <div className={styles.arches} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.glowA}`} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.glowB}`} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.glowC}`} aria-hidden="true" />
      {/* Coral stage of the borrower side: spreads from the phone over the violet one */}
      <div className={styles.coral} aria-hidden="true" />

      <div className={styles.shell}>
        <div className={styles.content}>
          <p className={styles.eyebrow} data-intro="text">
            L’app gratuite pour organiser vos prêts d’argent entre proches.
          </p>

          <h1 id="hero-title" className={styles.title}>
            <span className={styles.titleLine} data-intro="text">
              Un prêt que vous
            </span>
            <span className={styles.titleLine} data-intro="text">
              <strong className={styles.accent}>fixez à deux.</strong>
              <svg className={styles.titleSpark} viewBox="0 0 40 40" aria-hidden="true">
                <path d="M8 6l3 11M20 4l-2 12M30 13l-9 6" />
              </svg>
            </span>
          </h1>

          <p className={styles.lead} data-intro="text">
            Vous décidez ensemble du montant et des dates. <br className={styles.wideBreak} />
            Chacun suit les échéances et reçoit les rappels aux dates fixées. <br className={styles.wideBreak} />
            Votre carnet de prêt partagé ne se met à jour qu’une fois le versement confirmé par celui qui l’a
            reçu.
          </p>

          <div className={styles.side} data-intro="text">
            <div className={styles.mode} role="group" aria-label="Voir l’application côté prêteur ou côté emprunteur">
              <span className={styles.modeThumb} aria-hidden="true" />
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`${styles.modeBtn} ${role === m.id ? styles.modeBtnActive : ''}`}
                  aria-pressed={role === m.id}
                  onClick={() => onRole(m.id)}
                >
                  <svg className={styles.modeCheck} viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.note} data-intro="text">
            <p>
              Les versements se font directement entre vous,{' '}
              <span className={styles.nowrap}>hors de l’app.</span> <strong>tillit</strong> garde la trace de vos
              engagements.
            </p>
            <p className={styles.limit}>
              0&nbsp;% d’intérêt ·{' '}
              <span className={styles.nowrap}>
                Jusqu’à 1&nbsp;500&nbsp;€ par prêt
                <CapInfo />
              </span>
            </p>
            <a className={styles.demoLink} href="#parcours">
              Voir un prêt en 4 étapes
            </a>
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
        </div>

        <HeroVisual mode={screenMode} />
      </div>
    </section>
  );
}
