import themes from './faq.json';

/** 'p' is shown to the one who lends, 'e' to the one who borrows, 'pe' to both. */
export type FaqItem = { q: string; html: string; roles: string };
export type FaqTheme = { id: string; title: string; items: FaqItem[] };

export const FAQ_THEMES = themes as FaqTheme[];
export const FAQ_ITEMS = FAQ_THEMES.flatMap((theme) => theme.items);
