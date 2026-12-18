import themes from './faq.json';

/** 'p' is shown to the one who lends, 'e' to the one who borrows, 'pe' to both.
 *  `id` is the anchor of the question: /faq#pret-deja-verse opens it directly. */
export type FaqItem = { id: string; q: string; html: string; roles: string };
export type FaqTheme = { id: string; title: string; items: FaqItem[] };

export const FAQ_THEMES = themes as FaqTheme[];
export const FAQ_ITEMS = FAQ_THEMES.flatMap((theme) => theme.items);
export const faqItem = (id: string) => FAQ_ITEMS.find((item) => item.id === id);
