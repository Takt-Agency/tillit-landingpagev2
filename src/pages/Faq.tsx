import { useEffect, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import page from './Page.module.css';
import ui from '../components/ui/ui.module.css';
import Arrow from '../components/ui/Arrow';
import PageHero from '../components/PageHero/PageHero';
import RoleToggle, { type FilterMode } from '../components/ui/RoleToggle';
import Waitlist from '../components/Waitlist/Waitlist';
import { useTitle } from '../components/ui/useTitle';
import { FAQ_THEMES } from '../content/faq';
import { matches } from '../lib/search';

const text = (html: string) => html.replace(/<[^>]+>/g, ' ');

export default function Faq() {
  useTitle('Questions fréquentes');
  const [mode, setMode] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const { hash } = useLocation();
  const navigate = useNavigate();

  // 'p': the one who lends ("prêteur"), 'e': the one who borrows ("emprunteur")
  const side = mode === 'lend' ? 'p' : mode === 'borrow' ? 'e' : '';
  const themes = FAQ_THEMES.map((theme) => ({
    ...theme,
    items: theme.items.filter(
      (item) => item.roles.includes(side) && matches(`${item.q} ${text(item.html)}`, query),
    ),
  })).filter((theme) => theme.items.length > 0);

  // /faq#pret-deja-verse: the question is opened and brought into view
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (!(el instanceof HTMLDetailsElement)) return;
    el.open = true;
    requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }, [hash]);

  // links to our own pages inside the answers stay in the app
  const onAnswerClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = (e.target as HTMLElement).closest('a')?.getAttribute('href');
    if (!href || !href.startsWith('/')) return;
    e.preventDefault();
    navigate(href);
  };

  return (
    <main id="contenu">
      <PageHero
        eyebrow="FAQ"
        title="Questions fréquentes"
        lead="Ce qu’il faut savoir pour prêter ou emprunter avec tillit."
        mascot="attentive"
      />

      <div className={page.body}>
        <div className={`${page.inner} ${page.narrow}`}>
          <div className={page.tools}>
            <div className={page.toolsRow}>
              <RoleToggle mode={mode} onChange={setMode} withAll label="Filtrer les questions" />
              <label className={page.search}>
                <span className="sr-only">Rechercher une question</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="M16 16l4.5 4.5" />
                </svg>
                <input
                  type="search"
                  placeholder="Rechercher une question"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
            </div>
            <ul className={page.chips} aria-label="Thèmes">
              {FAQ_THEMES.map((theme) => (
                <li key={theme.id}>
                  <a href={`#faq-${theme.id}`}>{theme.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div aria-live="polite" onClick={onAnswerClick}>
            {themes.length === 0 && <p className={page.empty}>Aucune question ne correspond à « {query} ».</p>}
            {themes.map((theme) => (
              <section
                key={theme.id}
                id={`faq-${theme.id}`}
                className={page.group}
                aria-labelledby={`faq-${theme.id}-title`}
              >
                <h2 id={`faq-${theme.id}-title`} className={page.groupTitle}>
                  {theme.title}
                </h2>
                <div className={page.questions}>
                  {theme.items.map((item) => (
                    <details key={item.id} id={item.id} className={ui.qa}>
                      <summary>{item.q}</summary>
                      <div className={ui.qaBody} dangerouslySetInnerHTML={{ __html: item.html }} />
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p style={{ marginTop: 'clamp(28px, 4vw, 48px)' }}>
            <Link to="/blog" className={ui.textLink}>
              Voir les guides <Arrow />
            </Link>
          </p>
        </div>
      </div>

      <Waitlist />
    </main>
  );
}
