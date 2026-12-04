import { Link } from 'react-router-dom';
import styles from './FaqTeaser.module.css';
import Arrow from '../ui/Arrow';
import { useSeen } from '../ui/useSeen';
import { MASCOTS } from '../ui/mascots';

/** The questions shown as bubbles (the space before "?" never breaks). */
const PREVIEW = [
  { q: 'TilliT est-il une banque ?', side: 'left' },
  { q: 'Peut-on demander des intérêts ?', side: 'right' },
  { q: 'Et si un mois je ne peux pas payer ?', side: 'left' },
];

export default function FaqTeaser() {
  const [ref, seen] = useSeen<HTMLElement>();

  return (
    <section
      className={styles.section}
      id="questions"
      ref={ref}
      aria-labelledby="faq-teaser-title"
      data-seen={seen || undefined}
    >
      <div className={styles.pattern} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.content}>
          <span className={styles.eyebrow}>FAQ</span>
          <h2 id="faq-teaser-title" className={styles.title}>
            Questions{' '}
            <span className={styles.titleEnd}>
              fréquentes
              <span className={styles.titleIcon} aria-hidden="true">
                ?
              </span>
            </span>
          </h2>
          <p className={styles.lead}>
            Les questions qu’on se pose avant de prêter, et celles qui arrivent après.
          </p>
          <Link to="/faq" className={styles.cta}>
            Toutes les questions
            <Arrow />
          </Link>
        </div>

        <div className={styles.side}>
        <ul className={styles.bubbles}>
          {PREVIEW.map((item, i) => (
            <li
              key={item.q}
              className={`${styles.bubbleRow} ${item.side === 'right' ? styles.bubbleRight : ''}`}
              style={{ '--i': i } as React.CSSProperties}
            >
              <Link to="/faq" className={styles.bubble}>
                <span className={styles.bubbleIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3.5c-5 0-9 3.4-9 7.6 0 2.3 1.2 4.300 3.100 5.700-.2 1.200-.8 2.400-1.700 3.300 1.900-.1 3.700-.8 5.100-1.900.8.2 1.600.3 2.500.3 5 0 9-3.400 9-7.600s-4-7.400-9-7.400zM8 12.400a1.300 1.300 0 1 1 0-2.600 1.300 1.300 0 0 1 0 2.600zm4 0a1.300 1.300 0 1 1 0-2.600 1.300 1.300 0 0 1 0 2.600zm4 0a1.300 1.300 0 1 1 0-2.600 1.300 1.300 0 0 1 0 2.600z" />
                  </svg>
                </span>
                <span>{item.q}</span>
                <svg className={styles.bubbleArrow} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
        {/* the mascot, ready to answer */}
        <img
          className={styles.mascot}
          src={MASCOTS.attentive.src}
          alt=""
          width={MASCOTS.attentive.width}
          height={MASCOTS.attentive.height}
          loading="lazy"
          decoding="async"
        />
        </div>
      </div>
    </section>
  );
}
