import { Link } from 'react-router-dom';
import styles from './Waitlist.module.css';
import ui from '../ui/ui.module.css';
import Arrow from '../ui/Arrow';
import { useSeen } from '../ui/useSeen';
import mascot from '../../assets/mascotte-attente.webp';

/**
 * "TilliT arrive bientôt." A slim banner, like a newsletter block: the pitch, and one button
 * that leads to the waiting list (/liste-attente), where the form lives.
 */
export default function Waitlist() {
  const [ref, seen] = useSeen<HTMLElement>(0.3);

  return (
    <section
      className={styles.section}
      id="waitlist"
      ref={ref}
      aria-labelledby="waitlist-title"
      data-seen={seen || undefined}
    >
      <div className={ui.inner}>
        <div className={styles.banner}>
          <div className={styles.arches} aria-hidden="true" />

          <img
            className={styles.mascot}
            src={mascot}
            alt=""
            width={560}
            height={650}
            loading="lazy"
            decoding="async"
          />

          <div className={styles.copy}>
            <p className={styles.badge}>Bientôt disponible</p>
            <h2 id="waitlist-title" className={styles.title}>
              TilliT arrive bientôt.
            </h2>
            <p className={styles.lead}>
              Laisse ton prénom et ton e-mail : on te prévient le jour du lancement.
            </p>
          </div>

          <div className={styles.action}>
            <Link to="/liste-attente" className={ui.btnLight}>
              Être prévenu du lancement
              <span className={ui.btnArrow}>
                <Arrow />
              </span>
            </Link>
            <p className={styles.note}>Bientôt sur iOS et Android</p>
          </div>
        </div>
      </div>
    </section>
  );
}
