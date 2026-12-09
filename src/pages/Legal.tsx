import page from './Page.module.css';
import PageHero from '../components/PageHero/PageHero';
import Prose from '../components/Prose/Prose';
import { useTitle } from '../components/ui/useTitle';
import { LEGAL } from '../content/guides';

export default function Legal({ slug }: { slug: string }) {
  const doc = LEGAL.find((l) => l.slug === slug)!;
  useTitle(doc.title);

  return (
    <main id="contenu">
      <PageHero
        back={{ to: '/', label: 'Accueil' }}
        eyebrow="Informations légales"
        title={doc.title}
        mascot="tillitmascotte"
      />
      <div className={page.body}>
        <div className={page.inner}>
          <Prose html={doc.html} className={page.version} />
        </div>
      </div>
    </main>
  );
}
