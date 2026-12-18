import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import styles from './GuideCard.module.css';
import Arrow from '../ui/Arrow';
import { STAMP_PATH } from '../../lib/stamp';
import { article, articleImage, GUIDE_GROUPS, type GuideCard as Guide } from '../../content/guides';

type Cover = {
  tone: 'violet' | 'green' | 'coral';
  /** a sentence taken from the article, shown as a message */
  quote: string;
  icon: ReactNode;
};

/** The top of each card: a message from the article, in the colours of the example cards. */
const COVERS: Record<string, Cover> = {
  'preter-avant-virement': {
    tone: 'green',
    quote: 'Je te le prête, on se met d’accord sur quand.',
    // sheet of paper
    icon: <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />,
  },
  'preter-ou-donner': {
    tone: 'violet',
    quote: 'Les 2 000 € du 14 mars sont un prêt.',
    // gift
    icon: <path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1.5-3-5-3-5-.5S10 7 12 7zM12 7c1.5-3 5-3 5-.5S14 7 12 7z" />,
  },
  'demander-de-l-argent': {
    tone: 'violet',
    quote: 'Il me manque 400 €. Tu peux me les avancer ?',
    // speech bubble
    icon: (
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V16A2.5 2.5 0 0 1 4 13.5v-7zM9 10h6" />
    ),
  },
  'dire-non': {
    tone: 'coral',
    quote: 'Je regarde mon mois et je te réponds demain soir.',
    // heart
    icon: <path d="M12 20s-7-4.3-7-9.5A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.5C19 15.7 12 20 12 20z" />,
  },
  'pourquoi-utiliser-tillit': {
    tone: 'green',
    quote: 'J’ai prêté 200 € à un ami.',
    // two messages
    icon: (
      <path d="M3.5 5.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3.5 3v-3a2 2 0 0 1-2-2zM18 8.5h.5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2v3l-3.5-3H11a2 2 0 0 1-2-2v-.5" />
    ),
  },
  'imprevu-echeancier': {
    tone: 'green',
    quote: 'Est-ce qu’on décale celle de mars ?',
    // calendar
    icon: (
      <>
        <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
        <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 14.5l2 2 4-4" />
      </>
    ),
  },
  'remboursement-tarde': {
    tone: 'coral',
    quote: 'Tu as pu faire le versement du 5 ?',
    // clock
    icon: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
  },
  // the two legal notes have no drawing: they keep the conversation cover
  'declarer-pret-2062': {
    tone: 'violet',
    quote: 'Deux prêts la même année : 6 500 € au total.',
    // tax form
    icon: <path d="M7 3h10v18H7zM10 8h4M10 12h4M10 16h2" />,
  },
  'niveaux-signature-electronique': {
    tone: 'green',
    quote: 'Simple, avancée ou qualifiée ?',
    // pen signing
    icon: <path d="M4 19c3-1 4-4 6-4s1 3 3 3 3-2 5-2M14.5 4.5l3 3L10 15l-3.5.5.5-3.5z" />,
  },
};

/** French spacing: “?” and “€” never start a line on their own. */
const nb = (s: string) => s.replace(/ ([?€])/g, ' $1');

const category = (slug: string) =>
  GUIDE_GROUPS.find((group) => group.cards.some((c) => c.slug === slug))?.title;

/** One guide: a message from the article on top, then its theme, title and summary. The whole card is the link. */
export default function GuideCard({ guide, level = 3 }: { guide: Guide; level?: 3 | 4 }) {
  const Title = `h${level}` as 'h3' | 'h4';
  const cover = COVERS[guide.slug] ?? COVERS['demander-de-l-argent'];
  const time = article(guide.slug)?.time?.replace(' de lecture', '');
  const art = articleImage(guide.slug, 'card');

  return (
    <Link to={`/blog/${guide.slug}`} className={`${styles.card} ${styles[cover.tone]}`}>
      {art ? (
        <div className={styles.art}>
          <img src={art.src} alt="" width={art.width} height={art.height} loading="lazy" decoding="async" />
        </div>
      ) : (
        <div className={styles.cover} aria-hidden="true">
          <span className={styles.stamp}>
            <svg className={styles.stampEdge} viewBox="0 0 100 100">
              <path d={STAMP_PATH} />
            </svg>
            <svg className={styles.stampIcon} viewBox="0 0 24 24">
              {cover.icon}
            </svg>
          </span>
          <p className={styles.bubble}>{nb(cover.quote)}</p>
          <span className={styles.typing}>
            <i />
            <i />
            <i />
          </span>
        </div>
      )}

      <div className={styles.body}>
        <p className={styles.meta}>
          <span className={styles.category}>{category(guide.slug)}</span>
          {time && (
            <span className={styles.time}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M12 7.5V12l3 2" />
              </svg>
              {time}
            </span>
          )}
        </p>
        <Title className={styles.title}>{nb(guide.title)}</Title>
        <p className={styles.text}>{guide.text}</p>
        <span className={styles.more}>
          Lire l’article
          <span className={styles.moreArrow}>
            <Arrow />
          </span>
        </span>
      </div>
    </Link>
  );
}
