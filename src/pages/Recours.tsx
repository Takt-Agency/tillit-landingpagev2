import page from './Page.module.css';
import PageHero from '../components/PageHero/PageHero';
import Prose from '../components/Prose/Prose';
import GuideCard from '../components/GuidesTeaser/GuideCard';
import { useTitle } from '../components/ui/useTitle';
import { article } from '../content/guides';

export default function Recours() {
  useTitle('Si ça coince');
  const next = article('remboursement-tarde')!;

  return (
    <main id="contenu">
      <PageHero
        back={{ to: '/blog', label: 'Tous les guides' }}
        title="Si ça coince"
        lead="Un remboursement tarde ? Commence par vérifier ce qui était prévu, puis rouvre la discussion avec ton proche."
        mascot
      />
      <div className={page.body}>
        <div className={page.inner}>
          <Prose>
            <h2>Vérifier ensemble</h2>
            <p>
              Reprenez le montant, la date convenue et les versements déjà confirmés. Si ton proche dit avoir
              fait un virement, vérifiez la date et le montant avant de confirmer la réception.
            </p>

            <h2>Proposer une suite concrète</h2>
            <div className="carte">
              <p className="t-petit">Ce que tu peux écrire</p>
              <p>
                « On avait prévu 100 € le 12. Est-ce qu’on peut en parler et fixer une date qui marche pour
                nous deux ? »
              </p>
            </div>
            <p>Une nouvelle date s’applique dans le suivi une fois acceptée des deux côtés.</p>

            <h2>Si la discussion s’arrête</h2>
            <p>
              Garde les éléments dont tu disposes, comme votre accord, les échanges et les justificatifs.
              TilliT aide au suivi du prêt. Pour connaître les démarches adaptées à ta situation, consulte
              les informations officielles.{' '}
              <a
                href="https://www.service-public.gouv.fr/particuliers/vosdroits/F2975"
                target="_blank"
                rel="noopener noreferrer"
              >
                Service Public · Reconnaissance de dette et démarches
              </a>
              .
            </p>
          </Prose>
          <div className={page.after}>
            <GuideCard guide={{ slug: next.slug, title: next.title, text: next.lead }} level={3} />
          </div>
        </div>
      </div>
    </main>
  );
}
