import articles from './articles.json';
import legal from './legal.json';

export type Article = {
  slug: string;
  title: string;
  /** reading time; the short legal notes have none */
  time?: string;
  lead: string;
  /** name of the illustration in assets/guides (without .webp); the card uses `<image>-carte` */
  image?: string;
  imageAlt?: string;
  html: string;
  more: string[];
};

export const ARTICLES = articles as Article[];
export const article = (slug: string) => ARTICLES.find((a) => a.slug === slug);

/** The drawn illustrations of the guides, by file name. */
const IMAGES = import.meta.glob('../assets/guides/*.webp', { eager: true, import: 'default' }) as Record<
  string,
  string
>;
const imageUrl = (name: string) => IMAGES[`../assets/guides/${name}.webp`];

/** The illustration of an article: large in its header, smaller on its card. */
export const articleImage = (slug: string, size: 'page' | 'card') => {
  const a = article(slug);
  if (!a?.image) return undefined;
  const src = imageUrl(size === 'card' ? `${a.image}-carte` : a.image);
  return src
    ? { src, alt: a.imageAlt ?? '', width: size === 'card' ? 520 : 1200, height: size === 'card' ? 293 : 675 }
    : undefined;
};

/** `keywords` widen the search without being shown. */
export type GuideCard = { slug: string; title: string; text: string; keywords?: string };

const card = (slug: string, text: string, title?: string, keywords?: string): GuideCard => ({
  slug,
  text,
  title: title ?? article(slug)!.title,
  ...(keywords ? { keywords } : {}),
});

/** The guides page: four themes. */
export const GUIDE_GROUPS: { id: string; title: string; cards: GuideCard[] }[] = [
  {
    id: 'preter',
    title: 'Prêter à un proche',
    cards: [
      card(
        'preter-avant-virement',
        'Le montant, les dates et la convention de prêt à mettre par écrit avant le virement.',
        undefined,
        'reconnaissance de dette contrat de prêt',
      ),
      card('preter-ou-donner', 'Ce qui sépare les deux gestes et la phrase à écrire le jour du virement.'),
    ],
  },
  {
    id: 'en-parler',
    title: 'Parler d’argent',
    cards: [
      card('demander-de-l-argent', 'Quand aborder le sujet, quelle somme demander et quelles dates proposer.'),
      card('dire-non', 'Les mots pour poser une limite et les autres manières d’aider.'),
      card(
        'pourquoi-utiliser-tillit',
        'De l’accord à l’oral au suivi partagé des remboursements.',
        undefined,
        'whatsapp note accord verbal oral',
      ),
    ],
  },
  {
    id: 'rembourser',
    title: 'Suivre les remboursements',
    cards: [
      card('imprevu-echeancier', 'Comment réaménager un calendrier avant que le silence s’installe.'),
      card('remboursement-tarde', 'Ce qu’il faut vérifier avant d’écrire et comment relancer sur le calendrier.'),
    ],
  },
  {
    id: 'reperes',
    title: 'Repères juridiques et fiscaux · France',
    cards: [
      card(
        'declarer-pret-2062',
        'En France, un prêt entre particuliers de plus de 5 000 € doit être déclaré aux impôts. Plusieurs prêts sur la même année peuvent aussi compter ensemble.',
        undefined,
        'impôts formulaire 2062 déclaration',
      ),
      card(
        'niveaux-signature-electronique',
        'Ce guide explique les trois niveaux de signature électronique. tillit ne propose pas de signature électronique actuellement.',
        undefined,
        'eIDAS signature',
      ),
    ],
  },
];

/** The three guides shown on the home page: same titles as on the guides page. */
export const HOME_GUIDES: GuideCard[] = [
  card(
    'demander-de-l-argent',
    'Quand aborder le sujet, par quelle phrase commencer et quelles dates proposer.',
  ),
  card(
    'pourquoi-utiliser-tillit',
    'De l’accord à l’oral au suivi partagé des remboursements.',
    'Pourquoi pas WhatsApp ou une note ?',
  ),
  card(
    'imprevu-echeancier',
    'Comment en parler avant le prochain versement et proposer un calendrier que tu peux tenir.',
  ),
];

export type LegalPage = { slug: string; title: string; html: string };
export const LEGAL = legal as LegalPage[];
