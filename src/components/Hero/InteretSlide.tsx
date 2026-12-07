import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import hero from './Hero.module.css';
import note from './NoteSlide.module.css';
import styles from './InteretSlide.module.css';
// "Confiante" pose: both thumbs up
import mascot from '../../assets/mascottes/confiante.webp';

/** A worked example: what is lent is exactly what comes back. */
const EXAMPLE = [
  { label: 'Somme prêtée', value: '500 €' },
  { label: 'Intérêts', value: '0 €' },
  { label: 'À rembourser', value: '500 €' },
];

type Props = {
  /** true while this slide is the one on screen: plays the entrance of the illustration */
  active: boolean;
};

/**
 * Third slide of the hero: "0 % d'intérêt". Same layout and pieces as the TilliT Note slide
 * (NoteSlide.module.css); this file only changes the content and a few positions.
 */
export default function InteretSlide({ active }: Props) {
  return (
    <>
      <div className={hero.content}>
        <p className={hero.eyebrow}>Entre proches</p>

        <h2 id="interet-title" className={note.title}>
          <span className={note.name}>Taux d’intérêt</span>
          <strong className={note.price}>
            0&nbsp;%
            <svg className={note.spark} viewBox="0 0 40 40" aria-hidden="true">
              <path d="M8 6l3 11M20 4l-2 12M30 13l-9 6" />
            </svg>
          </strong>
        </h2>

        <p className={hero.lead}>
          Ton proche rembourse la somme prêtée, rien de plus. L’argent va directement de l’un à
          l’autre, sans passer par TilliT.
        </p>

        <div className={styles.example}>
          <p className={styles.exampleHead}>Exemple</p>
          <dl className={styles.calc}>
            {EXAMPLE.map((row) => (
              <div key={row.label} className={styles.calcRow}>
                <dt>{row.label}</dt>
                <dd>{row.value.replace(' ', ' ')}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={`${hero.actions} ${note.actions}`}>
          <Link className={hero.cta} to="/liste-attente">
            Être prévenu du lancement
            <span className={hero.ctaArrow} aria-hidden="true">
              <svg viewBox="0 0 20 20">
                <path d="M6.5 13.5l7-7M7.5 6.5h6v6" />
              </svg>
            </span>
          </Link>
          <Link className={note.more} to="/faq">
            Questions fréquentes
          </Link>
        </div>

        <p className={hero.note}>
          TilliT ne garantit pas le remboursement&nbsp;: l’application vous aide à vous mettre
          d’accord et à suivre les versements.
        </p>
      </div>

      {/* Illustration: decorative, same 680 × 690 box as the other slides. */}
      <div className={`${note.visual} ${active ? note.on : ''}`} aria-hidden="true">
        {/* the stroke gradient (#note-orbit-grad) is defined once, in the TilliT Note slide */}
        <svg className={note.orbit} viewBox="0 0 720 260">
          <ellipse className={note.orbitLine} cx="360" cy="130" rx="345" ry="112" />
          <ellipse className={note.orbitShine} cx="360" cy="130" rx="345" ry="112" pathLength={1000} />
        </svg>

        <span className={note.floorGlow} />

        <div className={`${note.mascotPos} ${styles.mascotPos}`}>
          <div className={note.mascotIn}>
            <span className={note.floorShadow} />
            <img className={note.mascot} src={mascot} alt="" width={900} height={868} decoding="async" />
          </div>
        </div>

        {/* 3D coin: stacked layers give it its thickness */}
        <div className={`${note.coinPos} ${styles.coinPos}`}>
          <div className={note.coinIn}>
            <div className={note.coin}>
              {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                <span key={i} className={note.coinLayer} style={{ '--i': i } as CSSProperties} />
              ))}
              <span className={note.coinFace}>0&nbsp;%</span>
            </div>
          </div>
        </div>

        <div className={note.stickerPos}>
          <span className={note.sticker}>Sans intérêt</span>
        </div>

        <div className={`${note.toastPos} ${styles.toastPos}`}>
          <div className={note.toast}>
            <span className={note.toastIcon}>
              <svg viewBox="0 0 16 16">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
            </span>
            <span className={note.toastText}>
              <b>Prêt remboursé</b>
              <small>500&nbsp;€ sur 500&nbsp;€</small>
            </span>
            <strong className={note.toastAmount}>0&nbsp;€ d’intérêt</strong>
          </div>
        </div>

        <svg className={`${note.sparkle} ${note.sparkleA}`} viewBox="0 0 40 50">
          <path d="M8 18l6 7M22 4l-1 14M36 16l-8 6" />
        </svg>
        <svg className={`${note.sparkle} ${note.sparkleB}`} viewBox="0 0 50 60">
          <path d="M40 6l-6 14M18 12l8 10M6 34l15-3" />
        </svg>
      </div>
    </>
  );
}
