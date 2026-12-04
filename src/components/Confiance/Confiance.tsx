import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './Confiance.module.css';

/** What the one who lends writes… */
const LEND = [
  'Il te manque combien ?',
  'Je peux te prêter 100 €, pas plus.',
  'Là je peux pas, j’ai mon loyer qui passe demain.',
  'On en parle après ? Pas devant tout le monde.',
  'On dit 500 € en cinq fois, ça te va ?',
  'Tu peux commencer le mois prochain si ça t’arrange.',
  'Tu préfères que je te les donne en liquide ?',
  'Je t’ai fait le virement, tu l’as reçu ?',
  'On avait dit le 5, non ?',
  'Au fait, tu peux me rendre les 50 € avant vendredi ?',
  'J’aime pas trop te relancer, mais j’en ai besoin là.',
  'Je vois rien sur mon compte pour l’instant.',
  'J’ai reçu les 40 €, merci.',
  'OK, le 25 ça me va.',
  'T’inquiète, on verra ça.',
  'Ah oui, les 30 € en liquide, j’avais oublié.',
  'Je crois que tu m’as envoyé 20 € de trop.',
  'Tu veux qu’on en parle avec Sarah ?',
  'Laisse, garde les 10 € qui restent.',
  'C’est bon, tu me dois plus rien.',
];

/** …and what the one who borrows writes. */
const BORROW = [
  'Dis, tu peux me prêter 50 € jusqu’à vendredi ?',
  'Il me manque 300 € pour la rentrée de mon fils.',
  'Je sais que je te dois déjà de l’argent, mais tu pourrais m’en prêter encore ?',
  'Si ça te met dans la galère aussi, laisse tomber.',
  'On peut faire en trois fois au lieu de cinq ?',
  'Je te rends ça quand j’ai ma paie.',
  'C’est quoi ton RIB ?',
  'Je te dois combien déjà ?',
  'Je pensais que c’était le mois prochain.',
  'Je pourrai pas te rembourser ce mois-ci.',
  'J’ai un souci avec mon compte, le virement passe pas.',
  'Merde, j’ai oublié. Je te fais ça ce soir.',
  'On peut décaler au 25 ?',
  'Je peux te rendre 50 € au lieu de 100 ce mois-ci ?',
  'Le garagiste m’a demandé 200 € de plus que prévu.',
  'Je peux te les rendre en liquide samedi ?',
  'Ça te va si je te rends tout d’un coup ?',
  'Je viens de t’envoyer le reste.',
  'J’aurais dû te prévenir plus tôt.',
  'Merci encore de m’avoir dépanné.',
];

/** The people who write them: an initial and a colour each (avatars). */
const PEOPLE = [
  { name: 'Lucas', color: '#ef8068' },
  { name: 'Emma', color: '#8b63e8' },
  { name: 'Thomas', color: '#3f8fe0' },
  { name: 'Nina', color: '#1e8a4c' },
  { name: 'Inès', color: '#e0559a' },
  { name: 'Karim', color: '#f0a23b' },
  { name: 'Léa', color: '#5b35d5' },
  { name: 'Yanis', color: '#2a9d8f' },
];

/** Small tilts, repeated along a row: the cards look laid by hand. */
const TILTS = [-3, 2, -1.5, 2.8, -2.2, 1.2, -0.8, 2.4];

/** French spacing: “?”, “!” and “€” never start a line on their own. */
const nb = (s: string) => s.replace(/ ([?!€])/g, ' $1');

type Side = 'lend' | 'borrow';
type Message = { side: Side; text: string };
type Row = { messages: Message[]; seconds: number; reverse: boolean };

/** The two voices alternate inside a row, like a conversation. */
const mix = (lend: string[], borrow: string[]): Message[] =>
  lend.flatMap((text, i) => [
    { side: 'lend' as const, text },
    ...(borrow[i] ? [{ side: 'borrow' as const, text: borrow[i] }] : []),
  ]);

// One row above the title, one below, drifting in opposite directions
const ROWS: Row[] = [
  { messages: mix(LEND.slice(0, 10), BORROW.slice(0, 10)), seconds: 150, reverse: false },
  { messages: mix(LEND.slice(10), BORROW.slice(10)), seconds: 165, reverse: true },
];

function Bubbles({ row, index }: { row: Row; index: number }) {
  return (
    <div className={styles.row} style={{ '--i': index } as CSSProperties}>
      <div
        className={`${styles.track} ${row.reverse ? styles.trackReverse : ''}`}
        style={{ '--duration': `${row.seconds}s` } as CSSProperties}
      >
        {/* the second copy only closes the loop: hidden from assistive tech */}
        {[false, true].map((copy) => (
          <ul key={String(copy)} className={styles.group} aria-hidden={copy || undefined}>
            {row.messages.map((m, i) => {
              const person = PEOPLE[(i + index * 3) % PEOPLE.length];
              return (
                <li
                  key={m.text}
                  className={`${styles.bubble} ${styles[m.side]}`}
                  style={{ '--tilt': `${TILTS[(i + index * 2) % TILTS.length]}deg` } as CSSProperties}
                >
                  <span
                    className={styles.avatar}
                    style={{ '--c': person.color } as CSSProperties}
                    aria-hidden="true"
                  >
                    {person.name[0]}
                  </span>
                  <span className={styles.text}>{nb(m.text)}</span>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function Confiance() {
  const rootRef = useRef<HTMLElement>(null);
  // `seen` latches once (entrance); `running` follows the section in and out of view
  const [seen, setSeen] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      setRunning(true);
      return;
    }
    const reveal = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        reveal.disconnect();
      },
      { threshold: 0.18 },
    );
    // the rows only move while they are on screen
    const play = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting), {
      rootMargin: '120px 0px',
    });
    reveal.observe(root);
    play.observe(root);
    return () => {
      reveal.disconnect();
      play.disconnect();
    };
  }, []);

  return (
    <section
      className={styles.section}
      id="cadre"
      ref={rootRef}
      aria-labelledby="confiance-title"
      data-seen={seen || undefined}
      data-running={running || undefined}
    >
      <div className={styles.arcs} aria-hidden="true" />

      <div
        className={styles.wall}
        role="group"
        aria-label="Ce qu’on s’écrit quand on se prête de l’argent entre proches"
      >
        <Bubbles row={ROWS[0]} index={0} />
      </div>

      <div className={styles.inner}>
        <h2 id="confiance-title" className={styles.title}>
          <span className={styles.titleLine}>On ne remplace pas la confiance.</span>{' '}
          <span className={styles.titleLine}>
            On lui donne <span className={styles.framed}>un cadre.</span>
          </span>
        </h2>
      </div>

      <div
        className={styles.wall}
        role="group"
        aria-label="Ce qu’on s’écrit quand on se prête de l’argent entre proches (suite)"
      >
        <Bubbles row={ROWS[1]} index={1} />
      </div>
    </section>
  );
}
