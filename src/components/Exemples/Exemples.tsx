import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type TouchEvent } from 'react';
import styles from './Exemples.module.css';
import { STAMP_PATH } from '../../lib/stamp';

type Side = 'lend' | 'borrow';

type Copy = { title: string; context: string; answer: string; icon: ReactNode };

type Example = {
  tone: 'violet' | 'green' | 'coral';
  /** resting angle of the card, in degrees */
  tilt: number;
  lend: Copy;
  borrow: Copy;
};

// Three loans seen by the one who lends, three by the one who borrows (one per card face).
const EXAMPLES: Example[] = [
  {
    tone: 'violet',
    tilt: -1.6,
    lend: {
      title: 'Je dépanne un ami en fin de mois.',
      context: '« Je te rends tes 200 € bientôt. » Reste à savoir quand.',
      answer: 'Vous fixez une date ensemble dans tillit.',
      // bank card
      icon: (
        <>
          <rect x="3" y="6" width="18" height="12" rx="2.5" />
          <path d="M3 10.5h18" />
          <circle cx="16.5" cy="14.5" r="1.1" />
        </>
      ),
    },
    borrow: {
      title: 'Il me manque 300 € pour la rentrée de mon fils.',
      context: 'Le plus dur, c’est de lancer la conversation.',
      answer: 'Tu proposes tes dates de remboursement. Ton proche décide si ça lui convient.',
      // receipt
      icon: <path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21V3zM9 8h6M9 12h6" />,
    },
  },
  {
    tone: 'green',
    tilt: 1.2,
    lend: {
      title: 'J’avance le prix du billet d’avion d’un ami.',
      context: 'Il te remboursera les 600 € après le voyage.',
      answer: 'Vous fixez la date avant l’achat. tillit envoie des rappels avant les dates prévues.',
      // paper plane
      icon: <path d="M21 3 3 10.5l7 2.5 2.5 7L21 3zM10 13l4.5-4.5" />,
    },
    borrow: {
      title: 'Mes parents m’aident à payer mon déménagement.',
      context: 'Ils t’avancent 800 €. Tu veux pouvoir leur dire où tu en es sans refaire les comptes.',
      answer: 'Vous voyez tous les deux ce qui a été remboursé et ce qu’il reste à payer.',
      // moving truck (the wheels are filled with the stamp colour, over the body)
      icon: (
        <>
          <path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3.5v3h-7M5.5 10h4" />
          <circle cx="7" cy="17" r="1.9" style={{ fill: 'var(--stamp)' }} />
          <circle cx="17" cy="17" r="1.9" style={{ fill: 'var(--stamp)' }} />
        </>
      ),
    },
  },
  {
    tone: 'coral',
    tilt: -1,
    lend: {
      title: 'J’aide ma sœur à financer son permis.',
      context: 'Tu veux éviter que les 1 200 € prêtés reviennent à chaque repas de famille.',
      answer: 'Vous choisissez les mensualités ensemble. tillit se charge des rappels.',
      // driving licence
      icon: (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <circle cx="8.5" cy="10.5" r="2" />
          <path d="M5.5 16c.5-1.7 1.6-2.5 3-2.5s2.5.8 3 2.5M14.5 10h4M14.5 13.5h4" />
        </>
      ),
    },
    borrow: {
      title: 'Un proche me prête de quoi payer la caution.',
      context: 'Tu dois verser 1 100 € tout de suite, mais tu peux les rembourser en plusieurs fois.',
      answer: 'Vous fixez ensemble les dates de remboursement.',
      // key
      icon: (
        <>
          <circle cx="7.5" cy="12" r="3.5" />
          <path d="M11 12h10M17.5 12v3M20.5 12v2.5" />
        </>
      ),
    },
  },
];

const SIDES: { id: Side; label: string }[] = [
  { id: 'lend', label: 'Je prête' },
  { id: 'borrow', label: 'J’emprunte' },
];

/** French spacing: “?”, “!”, “»” and “€” never start a line on their own. */
const nb = (s: string) => s.replace(/ ([?!»€])/g, ' $1').replace(/« /g, '« ');

type Props = {
  /** the side of the loan the home page is read from (shared with the hero and the demo) */
  role: Side;
  onRole: (role: Side) => void;
};

export default function Exemples({ role: mode, onRole: setMode }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  // on a phone the cards are a deck: one at a time, a swipe or a dot shows the next one
  const [shown, setShown] = useState(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    swipe.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    // a horizontal gesture moves one card at most; a vertical one stays a scroll
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(t.clientY - start.y) * 1.4)
      setShown((i) => Math.min(EXAMPLES.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1))));
  };
  // latches once: the section plays its entrance the first time it comes into view
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      return;
    }
    const reveal = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        reveal.disconnect();
      },
      { threshold: 0.2 },
    );
    reveal.observe(root);
    return () => reveal.disconnect();
  }, []);

  // With a mouse, the card leans towards the pointer (the angles are read by the CSS)
  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    el.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-y * 12).toFixed(2)}deg`);
    el.style.setProperty('--px', `${(x * -14).toFixed(1)}px`);
    el.style.setProperty('--py', `${(y * -12).toFixed(1)}px`);
  };
  const rest = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    for (const p of ['--rx', '--ry', '--px', '--py']) el.style.removeProperty(p);
  };

  return (
    <section
      className={styles.section}
      id="exemples"
      ref={rootRef}
      aria-labelledby="exemples-title"
      data-seen={seen || undefined}
      data-mode={mode}
    >
      <div className={styles.inner}>
        <header className={styles.head}>
          <h2 id="exemples-title" className={styles.title}>
            Des exemples de prêts <span className={styles.accent}>entre proches</span>
          </h2>

          <div
            className={styles.mode}
            role="group"
            aria-label="Voir les exemples côté prêteur ou côté emprunteur"
          >
            <span className={styles.modeThumb} aria-hidden="true" />
            {SIDES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`${styles.modeBtn} ${mode === s.id ? styles.modeBtnActive : ''}`}
                aria-pressed={mode === s.id}
                onClick={() => setMode(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </header>

        <ul
          className={styles.cards}
          style={{ '--shown': shown } as CSSProperties}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {EXAMPLES.map((ex, i) => (
            <li
              key={ex.lend.title}
              className={`${styles.item} ${styles[ex.tone]}`}
              style={{ '--i': i, '--tilt': `${ex.tilt}deg` } as CSSProperties}
              data-current={i === shown || undefined}
            >
              <div className={styles.card} onPointerMove={lean} onPointerLeave={rest}>
                {/* Two faces: the card turns over when the side changes */}
                <div className={styles.flipper}>
                  {SIDES.map((s) => {
                    const copy = ex[s.id];
                    return (
                      <article
                        key={s.id}
                        className={`${styles.face} ${s.id === 'borrow' ? `${styles.faceBack} ${styles.coral}` : styles.violet}`}
                        aria-hidden={mode !== s.id || undefined}
                      >
                        <h3 className={styles.cardTitle}>{nb(copy.title)}</h3>
                        <p className={styles.context}>{nb(copy.context)}</p>
                        <p className={styles.answer}>{nb(copy.answer)}</p>
                        <span className={styles.stamp} aria-hidden="true">
                          <svg className={styles.stampEdge} viewBox="0 0 100 100">
                            <path d={STAMP_PATH} />
                          </svg>
                          <svg className={styles.stampIcon} viewBox="0 0 24 24">
                            {copy.icon}
                          </svg>
                        </span>
                      </article>
                    );
                  })}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className={styles.dots} role="group" aria-label="Parcourir les exemples">
          {EXAMPLES.map((ex, i) => (
            <button
              key={ex.lend.title}
              type="button"
              className={styles.dot}
              aria-label={`Afficher l’exemple ${i + 1}`}
              aria-pressed={i === shown}
              onClick={() => setShown(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
