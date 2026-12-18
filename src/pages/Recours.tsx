import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import page from './Page.module.css';
import PageHero from '../components/PageHero/PageHero';
import GuideCard from '../components/GuidesTeaser/GuideCard';
import { Anchor, HeroFloat, SCENE_FLAT, float3d as f } from '../components/Float3D/Float3D';
import MessageCard from '../components/Float3D/MessageCard';
import r from './Recours.module.css';
import { useTitle } from '../components/ui/useTitle';
import { useSeen } from '../components/ui/useSeen';
import { useScene3D } from '../components/ui/useScene3D';
import { article } from '../content/guides';

const MESSAGE =
  'On avait prévu 100 € le 12. Est-ce qu’on peut en parler et fixer une date qui marche pour nous deux ?';

/** One step of the page: its number on the rail, then the panel. */
function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className={r.step}>
      <div className={r.rail} aria-hidden="true">
        <span className={r.num}>{n}</span>
        <span className={r.line} />
      </div>
      {children}
    </li>
  );
}

/** Step 1: the three things to go over together, ticked one by one; a 3D coin next to the amount. Decorative. */
function ChecksVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [listRef, seen] = useSeen<HTMLUListElement>(0.5);
  useScene3D(ref, SCENE_FLAT);
  return (
    <div ref={ref} className={`${f.float} ${r.visual} ${f.floatTop}`} aria-hidden="true">
      <ul ref={listRef} className={`${r.checks} ${seen ? r.seen : ''}`}>
        {['Le montant', 'La date convenue', 'Les versements déjà confirmés'].map((label) => (
          <li key={label}>
            <span className={r.tick}>
              <svg viewBox="0 0 16 16">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
            </span>
            {label}
          </li>
        ))}
      </ul>
      <Anchor name="coin" className={f.cornerTopRight} />
    </div>
  );
}

/** Step 3: the papers to keep, as a small pile; a 3D check tile. Decorative. */
function DocsVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [pileRef, seen] = useSeen<HTMLDivElement>(0.5);
  useScene3D(ref, SCENE_FLAT);
  return (
    <div ref={ref} className={`${f.float} ${r.visual}`} aria-hidden="true">
      <div ref={pileRef} className={`${r.docs} ${seen ? r.seen : ''}`}>
        {['Votre accord', 'Les échanges', 'Les justificatifs'].map((label) => (
          <span key={label} className={r.doc}>
            <span className={r.docIcon}>
              <svg viewBox="0 0 24 24">
                <path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1-1.5z" />
                <path d="M14 3.5V8h4M9.5 12.5h5M9.5 16h5" />
              </svg>
            </span>
            {label}
          </span>
        ))}
      </div>
      <Anchor name="check" className={f.cornerRight} />
    </div>
  );
}

export default function Recours() {
  useTitle('Ton proche ne t’a pas remboursé ?');
  const next = article('remboursement-tarde')!;

  return (
    <main id="contenu">
      <PageHero
        back={{ to: '/blog', label: 'Tous les guides' }}
        title="Ton proche ne t’a pas remboursé ?"
        lead="Un remboursement tarde ? Commence par vérifier ce qui était prévu, puis rouvre la discussion avec ton proche."
        visual={<HeroFloat mascot="preoccupee" objects={['bubble', 'clock', 'bell']} />}
      />
      <div className={page.body}>
        <div className={page.inner}>
          <ol className={r.steps}>
            <Step n={1}>
              <section className={r.panel} aria-labelledby="recours-verifier">
                <div className={r.text}>
                  <h2 id="recours-verifier">Vérifier ensemble</h2>
                  <p>
                    Vérifie dans le <Link to="/confiance">carnet de prêt</Link> le montant et la date convenus,
                    puis les remboursements déjà confirmés. Si ton proche dit avoir fait un virement, vérifie que
                    tu l’as bien reçu avant de le confirmer.
                  </p>
                </div>
                <ChecksVisual />
              </section>
            </Step>

            <Step n={2}>
              <section className={r.panel} aria-labelledby="recours-proposer">
                <div className={r.text}>
                  <h2 id="recours-proposer">Proposer une suite concrète</h2>
                  <p>L’ancienne date reste celle prévue tant que vous n’avez pas accepté la nouvelle à deux.</p>
                </div>
                {/* the message to send, ready to copy; a 3D clock for the new date */}
                <MessageCard label="Ce que tu peux écrire" message={MESSAGE} object="clock" className={r.visual} />
              </section>
            </Step>

            <Step n={3}>
              <section className={`${r.panel} ${r.dark}`} aria-labelledby="recours-arret">
                <div className={r.text}>
                  <h2 id="recours-arret">Si la discussion s’arrête</h2>
                  <p>
                    Garde les éléments dont tu disposes, comme votre accord, les échanges et les
                    justificatifs. tillit ne tranche pas le désaccord et ne recouvre pas l’argent pour toi. Pour
                    connaître les démarches adaptées à ta situation, consulte les informations officielles.{' '}
                    <a
                      href="https://www.service-public.gouv.fr/particuliers/vosdroits/F2975"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Service Public · Reconnaissance de dette et démarches
                    </a>
                    .
                  </p>
                </div>
                <DocsVisual />
              </section>
            </Step>
          </ol>
          <div className={r.next}>
            <GuideCard guide={{ slug: next.slug, title: next.title, text: next.lead }} level={3} />
          </div>
        </div>
      </div>
    </main>
  );
}
