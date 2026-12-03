import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './Partners.module.css';
import franceIdentite from '../../assets/partenaires/france-identite-numerique.png';
import numixs from '../../assets/partenaires/station-numixs.png';
import mieuxEntreprendre from '../../assets/partenaires/mieux-entreprendre.svg';
import nexia from '../../assets/partenaires/nexia-digital.png';

// `scale` evens out the logos: some are drawn with a lot of empty space around them
const PARTNERS = [
  { name: 'France Identité Numérique', logo: franceIdentite, width: 640, height: 350, scale: 1.08 },
  { name: 'Station Numixs', logo: numixs, width: 679, height: 368, scale: 1.05 },
  { name: 'Mieux Entreprendre', logo: mieuxEntreprendre, width: 996, height: 391, scale: 0.88 },
  { name: 'Nexia Digital', logo: nexia, width: 4468, height: 923, scale: 0.86 },
];

export default function Partners() {
  const rootRef = useRef<HTMLElement>(null);
  // latches once: the bar plays its entrance the first time it comes into view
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
      { threshold: 0.4 },
    );
    reveal.observe(root);
    return () => reveal.disconnect();
  }, []);

  return (
    <section
      className={styles.section}
      id="partenaires"
      ref={rootRef}
      aria-labelledby="partners-title"
      data-seen={seen || undefined}
    >
      <div className={styles.inner}>
        {/* One slim white bar, like the navbar: the label on the left, the logos in a row */}
        <div className={styles.bar}>
          <div className={styles.label}>
            <h2 id="partners-title" className={styles.title}>
              Nos partenaires
            </h2>
            <p className={styles.sub}>Ils nous accompagnent</p>
          </div>

          <ul className={styles.list}>
            {PARTNERS.map((p, i) => (
              <li
                key={p.name}
                className={styles.partner}
                style={{ '--i': i, '--scale': p.scale } as CSSProperties}
              >
                <img
                  src={p.logo}
                  alt={p.name}
                  width={p.width}
                  height={p.height}
                  loading="lazy"
                  decoding="async"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
