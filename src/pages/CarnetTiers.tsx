import { Link } from 'react-router-dom';
import page from './Page.module.css';
import ui from '../components/ui/ui.module.css';
import Arrow from '../components/ui/Arrow';
import PageHero from '../components/PageHero/PageHero';
import Prose from '../components/Prose/Prose';
import { useTitle } from '../components/ui/useTitle';

export default function CarnetTiers() {
  useTitle('Le Carnet de prêt et le Tiers de confiance');

  return (
    <main id="contenu">
      <PageHero
        back={{ to: '/blog', label: 'Tous les guides' }}
        title="Le Carnet de prêt et le Tiers de confiance"
        lead="Retrouver ce qui a été convenu et savoir à qui parler quand la conversation devient difficile."
        mascot
      />
      <div className={page.body}>
        <div className={page.inner}>
          <Prose>
            <h2>Ce que tu retrouves dans le suivi</h2>
            <p>
              Le récapitulatif rassemble le montant, les dates prévues et les remboursements suivis dans
              TilliT. Quand tu déclares un remboursement, l’autre personne peut le confirmer. Une fois
              confirmé, le versement rejoint l’historique que vous pouvez consulter tous les deux.
            </p>
            <p>
              Une fois le prêt entièrement remboursé, il laisse une trace datée dans ton Carnet personnel. Tu
              choisis si tu veux le montrer. Il retrace les remboursements confirmés et n’attribue aucune
              note.
            </p>

            <h2>Quand le prêt est soldé</h2>
            <p>
              Après confirmation du dernier remboursement, le prêt apparaît comme soldé dans le parcours. Le
              récapitulatif permet ensuite de retrouver les dates et les versements confirmés. Si un
              versement est encore en attente de confirmation, vérifiez ensemble qu’il a bien été reçu.
            </p>

            <h2>Si vous avez besoin d’en parler à trois</h2>
            <p>
              Vous choisissez ensemble une personne de confiance et lui demandez si elle accepte ce rôle. Si
              le dialogue se bloque, vous pouvez faire appel à elle. Dans TilliT Note, vous décidez ensemble
              de ce que vous lui communiquez, par exemple la durée du prêt.
            </p>
            <p>Le tiers peut aider à reprendre contact et à parler d’un échéancier possible.</p>
            <div className="carte">
              <p className="t-petit">Par exemple</p>
              <p>
                « On a du mal à se reparler du prêt. Est-ce que tu pourrais nous aider à trouver un moment
                pour en discuter ? »
              </p>
            </div>
            <p>
              Son rôle se limite à faciliter la discussion. Si le tiers vous aide à reprendre contact mais
              qu’aucun nouvel échéancier ne se dégage, consulte la marche à suivre en cas de
              non-remboursement.
            </p>
          </Prose>
          <div className={page.after}>
            <Link to="/recours" className={ui.btn}>
              Si ça coince
              <span className={ui.btnArrow}>
                <Arrow />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
