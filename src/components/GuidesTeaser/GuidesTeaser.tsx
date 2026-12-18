import { Link } from 'react-router-dom';
import styles from './GuidesTeaser.module.css';
import ui from '../ui/ui.module.css';
import Arrow from '../ui/Arrow';
import GuideCard from './GuideCard';
import { useSeen } from '../ui/useSeen';
import { HOME_GUIDES } from '../../content/guides';

/** "Quelques conseils pour prêter ou emprunter": three guides, and the way to the six. */
export default function GuidesTeaser() {
  const [ref, seen] = useSeen<HTMLElement>();

  return (
    <section
      className={styles.section}
      id="conseils"
      ref={ref}
      aria-labelledby="guides-teaser-title"
      data-seen={seen || undefined}
    >
      <div className={ui.inner}>
        <div className={`${styles.head} ${ui.rise}`}>
          <div className={styles.headCopy}>
            <p className={ui.eyebrow}>Conseils</p>
            <h2 id="guides-teaser-title" className={ui.title}>
              <span className={styles.lend}>Prêter</span> aujourd’hui n’empêche pas d’
              <span className={styles.borrow}>emprunter</span> demain
            </h2>
            <p className={styles.sub}>
              Des guides pour demander un coup de main, fixer les dates ou en reparler si ça coince.
            </p>
          </div>
          <Link to="/blog" className={styles.all}>
            Voir tous les guides <Arrow />
          </Link>
        </div>

        <ul className={styles.cards}>
          {HOME_GUIDES.map((guide, i) => (
            <li key={guide.slug} className={ui.rise} style={{ '--delay': `${0.1 + i * 0.1}s` } as React.CSSProperties}>
              <GuideCard guide={guide} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
