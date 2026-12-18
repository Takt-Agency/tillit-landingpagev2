import { Link } from 'react-router-dom';
import ui from '../components/ui/ui.module.css';
import flow from '../components/MoneyFlow/MoneyFlow.module.css';
import Arrow from '../components/ui/Arrow';
import PageHero from '../components/PageHero/PageHero';
import MoneyFlow from '../components/MoneyFlow/MoneyFlow';
import { useTitle } from '../components/ui/useTitle';

/** "Le versement": the money goes from one person to the other, outside the app. Also step 03 of the demo. */
export default function Versements() {
  useTitle('Comment vous versez-vous l’argent ?');

  return (
    <main id="contenu">
      <PageHero
        back={{ to: '/#parcours', label: 'Retour à la démo' }}
        eyebrow="Le versement"
        title="Comment vous versez-vous l’argent ?"
        lead="Vous vous versez l’argent directement, par virement ou en espèces. L’argent ne passe jamais par tillit."
        mascot="proposition"
      />

      <MoneyFlow page>
        <p>
          Thomas verse 500&nbsp;€ à Léonie hors de l’application. Dans tillit, Thomas indique qu’il a envoyé
          l’argent et Léonie confirme qu’elle l’a reçu. Pour les remboursements, Léonie déclare ce qu’elle a
          versé et Thomas confirme l’avoir reçu.
        </p>
        <p>
          Pour retrouver un virement, copie le numéro de suivi du prêt dans le libellé de ton virement. Si tu es
          remboursé en espèces, tu peux enregistrer directement la somme reçue dans tillit.
        </p>
        <p className={flow.note}>
          tillit est une plateforme technique qui facilite l’organisation et le suivi d’un prêt entre
          particuliers. tillit ne fournit aucun conseil juridique, fiscal ou financier.
        </p>
        <Link to="/#parcours" className={ui.textLink}>
          Retour à la démo <Arrow />
        </Link>
      </MoneyFlow>
    </main>
  );
}
