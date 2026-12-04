import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './Partners.module.css';
import { STAMP_PATH } from '../../lib/stamp';
import franceIdentite from '../../assets/partenaires/france-identite-numerique.png';
import numixs from '../../assets/partenaires/station-numixs.png';
import mieuxEntreprendre from '../../assets/partenaires/mieux-entreprendre.svg';
import nexia from '../../assets/partenaires/nexia-digital.png';

// `scale` evens out the logos: some are drawn with a lot of empty space around them.
// `tilt` is the resting angle of the tile, `tone` the colour of its seal and of its halo.
const PARTNERS = [
  { name: 'France Identité Numérique', logo: franceIdentite, width: 640, height: 350, scale: 1.08, tilt: -2.2, tone: 'violet' },
  { name: 'Station Numixs', logo: numixs, width: 679, height: 368, scale: 1.05, tilt: 1.6, tone: 'coral' },
  { name: 'Mieux Entreprendre', logo: mieuxEntreprendre, width: 996, height: 391, scale: 0.88, tilt: -1.2, tone: 'green' },
  { name: 'Nexia Digital', logo: nexia, width: 4468, height: 923, scale: 0.86, tilt: 2, tone: 'violet' },
] as const;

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
      { threshold: 0.25 },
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
      <div className={styles.arcs} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.head}>
          <p className={styles.eyebrow}>Nos partenaires</p>
          <h2 id="partners-title" className={styles.title}>
            Ils nous <span className={styles.accent}>accompagnent</span>
          </h2>
        </div>

        {/* Four tiles pinned at a slight angle, like the example cards: each one floats gently,
            straightens and lifts under the pointer */}
        <ul className={styles.list}>
          {PARTNERS.map((p, i) => (
            <li
              key={p.name}
              className={`${styles.partner} ${styles[p.tone]}`}
              style={{ '--i': i, '--scale': p.scale, '--tilt': `${p.tilt}deg` } as CSSProperties}
            >
              <div className={styles.float}>
                <div className={styles.tile}>
                  <span className={styles.seal} aria-hidden="true">
                    <svg className={styles.sealEdge} viewBox="0 0 100 100">
                      <path d={STAMP_PATH} />
                    </svg>
                    <svg className={styles.sealIcon} viewBox="0 0 24 24">
                      <path d="M6 12.5l4 4 8-8.5" />
                    </svg>
                  </span>
                  <div className={styles.logo}>
                    <img
                      src={p.logo}
                      alt=""
                      width={p.width}
                      height={p.height}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <p className={styles.name}>{p.name}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
