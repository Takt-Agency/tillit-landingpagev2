import { Navigate, useParams } from 'react-router-dom';
import page from './Page.module.css';
import PageHero from '../components/PageHero/PageHero';
import Prose from '../components/Prose/Prose';
import GuideCard from '../components/GuidesTeaser/GuideCard';
import { useTitle } from '../components/ui/useTitle';
import { article, articleImage } from '../content/guides';
import type { MascotName } from '../components/ui/mascots';

/** The situation of the mascot that goes with each guide. */
const ARTICLE_MASCOT: Record<string, MascotName> = {
  'preter-avant-virement': 'signature',
  'preter-ou-donner': 'desaccord',
  'demander-de-l-argent': 'inquiete',
  'dire-non': 'grave',
  'imprevu-echeancier': 'reamenagee',
  'remboursement-tarde': 'relance-douce',
};

export default function ArticlePage() {
  const { slug = '' } = useParams();
  const current = article(slug);
  useTitle(current?.title ?? 'Conseils');

  if (!current) return <Navigate to="/blog" replace />;

  const more = current.more.map(article).filter((a) => a !== undefined);
  const art = articleImage(current.slug, 'page');

  return (
    <main id="contenu">
      <article>
        <PageHero
          back={{ to: '/blog', label: 'Tous les guides' }}
          eyebrow={current.time ?? 'Repères · France'}
          title={current.title}
          lead={current.lead}
          mascot={ARTICLE_MASCOT[current.slug] ?? 'guide-1'}
          wide={Boolean(art)}
          visual={
            art && (
              <figure className={page.articleArt}>
                <img src={art.src} alt={art.alt} width={art.width} height={art.height} decoding="async" />
              </figure>
            )
          }
        />
        <div className={page.body}>
          <div className={page.inner}>
            <Prose html={current.html} />
          </div>
        </div>
      </article>

      <section className={page.more} aria-labelledby="more-title">
        <div className={page.inner}>
          <h2 id="more-title">À lire aussi</h2>
          <ul className={page.cards}>
            {more.map((a) => (
              <li key={a.slug}>
                <GuideCard guide={{ slug: a.slug, title: a.title, text: a.lead }} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
