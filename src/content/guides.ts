import articles from './articles.json';
import legal from './legal.json';

export type Article = {
  slug: string;
  title: string;
  time: string;
  lead: string;
  html: string;
  more: string[];
};

export const ARTICLES = articles as Article[];
export const article = (slug: string) => ARTICLES.find((a) => a.slug === slug);

export type GuideCard = { slug: string; title: string; text: string };

const card = (slug: string, text: string, title?: string): GuideCard => ({
  slug,
  text,
  title: title ?? article(slug)!.title,
});

/** The guides page: three themes, two articles each. */
export const GUIDE_GROUPS: { id: string; title: string; cards: GuideCard[] }[] = [
  {
    id: 'preter',
    title: 'Prêter à un proche',
    cards: [
      card(
        'preter-avant-virement',
        'Le montant, les dates et la convention de prêt à mettre par écrit avant le virement.',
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
];

/** The three guides shown on the home page. */
export const HOME_GUIDES: GuideCard[] = [
  card(
    'demander-de-l-argent',
    'Quand aborder le sujet, par quelle phrase commencer et quelles dates proposer.',
  ),
  card(
    'dire-non',
    'Comment prendre le temps de répondre, poser ta limite et proposer une autre façon d’aider.',
    'Comment dire non sans abîmer la relation ?',
  ),
  card(
    'imprevu-echeancier',
    'Comment en parler avant le prochain versement et proposer un calendrier que tu peux tenir.',
    'Que faire si le calendrier ne tient plus ?',
  ),
];

export type LegalPage = { slug: string; title: string; html: string };
export const LEGAL = legal as LegalPage[];
