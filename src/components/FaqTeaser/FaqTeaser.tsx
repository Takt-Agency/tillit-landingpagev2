import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import styles from './FaqTeaser.module.css';
import Arrow from '../ui/Arrow';
import { useSeen } from '../ui/useSeen';
import { MASCOTS } from '../ui/mascots';
import { faqItem, type FaqItem } from '../../content/faq';

/** The four questions of the home page (ids of content/faq.json): they open in place. */
const PREVIEW = ['utiliser-tillit', 'imprevu', 'pret-deja-verse', 'proposer-pret']
  .map(faqItem)
  .filter((item): item is FaqItem => Boolean(item));

/** French spacing: "?" never starts a line on its own. */
const nb = (s: string) => s.replace(/ \?/g, ' ?');

export default function FaqTeaser() {
  const [ref, seen] = useSeen<HTMLElement>();

  const all = (
    <Link to="/faq" className={styles.cta}>
      Toutes les questions
      <Arrow />
    </Link>
  );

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
        <div className={styles.intro}>
          <div className={styles.content}>
            <span className={styles.eyebrow}>FAQ</span>
            <h2 id="faq-teaser-title" className={styles.title}>
              Questions fréquentes
            </h2>
            <div className={styles.wideOnly}>{all}</div>
          </div>
          {/* the mascot, next to the title, raising a finger towards the questions */}
          <div className={styles.mascotWrap} aria-hidden="true">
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

        <div className={styles.side}>
          <ul className={styles.bubbles}>
            {PREVIEW.map((item, i) => (
              <li
                key={item.id}
                className={`${styles.bubbleRow} ${i % 2 ? styles.bubbleRight : ''}`}
                style={{ '--i': i } as CSSProperties}
              >
                <details className={styles.qa}>
                  <summary className={styles.bubble}>
                    <span className={styles.bubbleIcon} aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M12 3.5c-5 0-9 3.4-9 7.6 0 2.3 1.2 4.3 3.1 5.7-.2 1.2-.8 2.4-1.7 3.3 1.9-.1 3.7-.8 5.1-1.9.8.2 1.6.3 2.5.3 5 0 9-3.4 9-7.6s-4-7.4-9-7.4zM8 12.4a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z" />
                      </svg>
                    </span>
                    <span className={styles.question}>{nb(item.q)}</span>
                    <svg className={styles.bubbleArrow} viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </summary>
                  <div className={styles.answer} dangerouslySetInnerHTML={{ __html: item.html }} />
                </details>
              </li>
            ))}
          </ul>
          <div className={styles.narrowOnly}>{all}</div>
        </div>
      </div>
    </section>
  );
}
