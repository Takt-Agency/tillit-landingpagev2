import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import styles from './PageHero.module.css';
import mascotGuide from '../../assets/mascotte-guide.webp';

type Props = {
  title: ReactNode;
  lead?: ReactNode;
  eyebrow?: string;
  back?: { to: string; label: string };
  mascot?: boolean;
  children?: ReactNode;
};

/** Top of every inner page: the violet stage of the home hero, in a shorter band. */
export default function PageHero({ title, lead, eyebrow, back, mascot, children }: Props) {
  return (
    <header className={styles.hero}>
      <div className={styles.arches} aria-hidden="true" />
      <div className={`${styles.inner} ${mascot ? styles.withMascot : ''}`}>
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
        {mascot && (
          <img className={styles.mascot} src={mascotGuide} alt="" width={900} height={733} decoding="async" />
        )}
      </div>
    </header>
  );
}
