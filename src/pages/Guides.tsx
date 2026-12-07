import { useState } from 'react';
import { Link } from 'react-router-dom';
import page from './Page.module.css';
import ui from '../components/ui/ui.module.css';
import Arrow from '../components/ui/Arrow';
import PageHero from '../components/PageHero/PageHero';
import GuideCard from '../components/GuidesTeaser/GuideCard';
import { useTitle } from '../components/ui/useTitle';
import { GUIDE_GROUPS } from '../content/guides';
import { matches } from '../lib/search';

const ELSEWHERE = [
  { to: '/faq', label: 'Les questions fréquentes sur TilliT Note' },
  { to: '/recours', label: 'Si ça coince' },
  { to: '/confiance', label: 'Le Carnet de prêt et le Tiers de confiance' },
];

export default function Guides() {
  useTitle('Conseils pour prêter ou emprunter');
  const [query, setQuery] = useState('');

  const groups = GUIDE_GROUPS.map((group) => ({
    ...group,
    cards: group.cards.filter((c) => matches(`${c.title} ${c.text} ${c.keywords ?? ''} ${group.title}`, query)),
  })).filter((group) => group.cards.length > 0);

  return (
    <main id="contenu">
      <PageHero
        eyebrow="Conseils"
        title="Avant de parler d’argent à un proche"
        lead="Des conseils courts pour prêter, demander un coup de main ou parler d’un remboursement."
        mascot="guide"
      />

      <div className={page.body}>
        <div className={page.inner}>
          <div className={page.tools}>
            <label className={page.search}>
              <span className="sr-only">Rechercher dans les guides</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4.5 4.5" />
              </svg>
              <input
                type="search"
                placeholder="Rechercher dans les guides"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <ul className={page.chips} aria-label="Thèmes">
              {GUIDE_GROUPS.map((group) => (
                <li key={group.id}>
                  <a href={`#${group.id}`}>{group.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div aria-live="polite">
            {groups.length === 0 && <p className={page.empty}>Aucun guide ne correspond à « {query} ».</p>}
            {groups.map((group) => (
              <section key={group.id} id={group.id} className={page.group} aria-labelledby={`${group.id}-title`}>
                <h2 id={`${group.id}-title`} className={page.groupTitle}>
                  {group.title}
                </h2>
                <ul className={page.cards}>
                  {group.cards.map((guide) => (
                    <li key={guide.slug}>
                      <GuideCard guide={guide} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <section className={page.closing} style={{ marginTop: 'clamp(40px, 6vw, 80px)' }} aria-labelledby="guides-else">
            <h2 id="guides-else">Et si ta question est déjà posée ?</h2>
            <ul className={page.linkList}>
              {ELSEWHERE.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={ui.textLink}>
                    {link.label} <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
