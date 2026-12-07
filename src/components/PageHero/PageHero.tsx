import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import styles from './PageHero.module.css';
import { MASCOTS, type MascotName } from '../ui/mascots';

type Props = {
  title: ReactNode;
  lead?: ReactNode;
  eyebrow?: string;
  back?: { to: string; label: string };
  /** the mascot shown on the right, by the name of its situation (hidden on small screens) */
  mascot?: MascotName;
  /** a richer illustration shown on the right instead of the plain mascot */
  visual?: ReactNode;
  /** the visual is a wide drawing: it gets more room, and stays visible on small screens */
  wide?: boolean;
  children?: ReactNode;
};

/** Top of every inner page: the violet stage of the home hero, in a shorter band. */
export default function PageHero({ title, lead, eyebrow, back, mascot, visual, wide, children }: Props) {
  return (
    <header className={styles.hero}>
      <div className={styles.arches} aria-hidden="true" />
      <div
        className={`${styles.inner} ${mascot || visual ? styles.withMascot : ''} ${
          visual && wide ? styles.wide : ''
        }`}
      >
        <div className={styles.copy}>
          {back && (
            <Link to={back.to} className={styles.back}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              {back.label}
            </Link>
          )}
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h1 className={styles.title}>{title}</h1>
          {lead && <p className={styles.lead}>{lead}</p>}
          {children}
        </div>
        {visual && <div className={styles.visual}>{visual}</div>}
        {mascot && !visual && (
          <img
            className={styles.mascot}
            src={MASCOTS[mascot].src}
            alt=""
            width={MASCOTS[mascot].width}
            height={MASCOTS[mascot].height}
            decoding="async"
          />
        )}
      </div>
    </header>
  );
}
