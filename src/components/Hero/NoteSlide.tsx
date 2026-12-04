import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import hero from './Hero.module.css';
import styles from './NoteSlide.module.css';
// "Guide" pose, pointing at the phone and its three steps
import mascot from '../../assets/mascottes/guide-1.webp';

const FEATURES = [
  { title: 'Échéancier partagé', text: 'Montant et dates fixés ensemble' },
  { title: 'Suivi des remboursements', text: 'Tout au même endroit' },
  { title: 'Rappels automatiques', text: 'Plus besoin de relancer' },
];

type Props = {
  /** true while this slide is the one on screen: plays the entrance of the illustration */
  active: boolean;
};

/**
 * Second slide of the hero: "TilliT Note 0 €", the free plan.
 * Same two columns as the first slide (text, then illustration).
 */
export default function NoteSlide({ active }: Props) {
  return (
    <>
      <div className={hero.content}>
        <p className={hero.eyebrow}>La formule gratuite</p>

        <h2 id="note-title" className={styles.title}>
          <span className={styles.name}>TilliT Note</span>
          <strong className={styles.price}>
            0&nbsp;€
            <svg className={styles.spark} viewBox="0 0 40 40" aria-hidden="true">
              <path d="M8 6l3 11M20 4l-2 12M30 13l-9 6" />
            </svg>
          </strong>
        </h2>

        <p className={hero.lead}>
          Sans frais ni abonnement. Pour les prêts entre proches jusqu’à{' '}
          <strong className={styles.amount}>1&nbsp;500&nbsp;€</strong>.
        </p>

        <ul className={styles.features}>
          {FEATURES.map((f) => (
            <li key={f.title}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
              <b>{f.title}</b>
              <span>{f.text}</span>
            </li>
          ))}
        </ul>

        <div className={`${hero.actions} ${styles.actions}`}>
          <Link className={hero.cta} to="/liste-attente">
            Être prévenu du lancement
            <span className={hero.ctaArrow} aria-hidden="true">
              <svg viewBox="0 0 20 20">
                <path d="M6.5 13.5l7-7M7.5 6.5h6v6" />
              </svg>
            </span>
          </Link>
          <Link className={styles.more} to="/faq">
            Questions fréquentes
          </Link>
        </div>

        <p className={hero.note}>
          Sans intérêt, et l’argent ne passe jamais par TilliT&nbsp;: il va directement de l’un
          à l’autre.
        </p>
      </div>

      {/* Illustration: decorative. Placed in the same 680 × 690 box as the first slide.
          Each piece = position (follows the pointer) > entrance > idle movement. */}
      <div className={`${styles.visual} ${active ? styles.on : ''}`} aria-hidden="true">
        <svg className={styles.orbit} viewBox="0 0 720 260">
          <defs>
            <linearGradient id="note-orbit-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset=".25" stopColor="#e9ddff" stopOpacity=".9" />
              <stop offset=".55" stopColor="#ffffff" />
              <stop offset=".8" stopColor="#ffc2d6" stopOpacity=".95" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <ellipse className={styles.orbitLine} cx="360" cy="130" rx="345" ry="112" />
          <ellipse className={styles.orbitShine} cx="360" cy="130" rx="345" ry="112" pathLength={1000} />
        </svg>

        <span className={styles.floorGlow} />

        <div className={styles.mascotPos}>
          <div className={styles.mascotIn}>
            <span className={styles.floorShadow} />
            <img className={styles.mascot} src={mascot} alt="" width={900} height={712} decoding="async" />
          </div>
        </div>

        {/* 3D coin: stacked layers give it its thickness */}
        <div className={styles.coinPos}>
          <div className={styles.coinIn}>
            <div className={styles.coin}>
              {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                <span key={i} className={styles.coinLayer} style={{ '--i': i } as CSSProperties} />
              ))}
              <span className={styles.coinFace}>0&nbsp;€</span>
            </div>
          </div>
        </div>

        <div className={styles.stickerPos}>
          <span className={styles.sticker}>Jusqu’à 1&nbsp;500&nbsp;€</span>
        </div>

        {/* small notification card: fills the low corner, echoes "suivi des remboursements" */}
        <div className={styles.toastPos}>
          <div className={styles.toast}>
            <span className={styles.toastIcon}>
              <svg viewBox="0 0 16 16">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
            </span>
            <span className={styles.toastText}>
              <b>Remboursement reçu</b>
              <small>Échéance 2 sur 3</small>
            </span>
            <strong className={styles.toastAmount}>+50&nbsp;€</strong>
          </div>
        </div>

        <svg className={`${styles.sparkle} ${styles.sparkleA}`} viewBox="0 0 40 50">
          <path d="M8 18l6 7M22 4l-1 14M36 16l-8 6" />
        </svg>
        <svg className={`${styles.sparkle} ${styles.sparkleB}`} viewBox="0 0 50 60">
          <path d="M40 6l-6 14M18 12l8 10M6 34l15-3" />
        </svg>
      </div>
    </>
  );
}
