import { useRef } from 'react';
import { Link } from 'react-router-dom';
import page from './Page.module.css';
import s from './Story.module.css';
import c from './CarnetTiers.module.css';
import ui from '../components/ui/ui.module.css';
import Arrow from '../components/ui/Arrow';
import PageHero from '../components/PageHero/PageHero';
import { Anchor, HeroFloat, SCENE_FLAT, float3d as f } from '../components/Float3D/Float3D';
import MessageCard from '../components/Float3D/MessageCard';
import { useTitle } from '../components/ui/useTitle';
import { useSeen } from '../components/ui/useSeen';
import { useScene3D } from '../components/ui/useScene3D';
import { MASCOTS } from '../components/ui/mascots';

// example loan of the illustrations: 300 € paid back in three times
const PAYMENTS = [
  { date: '12 mars', done: true },
  { date: '12 avril', done: true },
  { date: '12 mai', done: false },
];

/** The recap of a loan: amount, progress and the status of each repayment; a 3D coin. Decorative. */
function RecapVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [cardRef, seen] = useSeen<HTMLDivElement>(0.4);
  useScene3D(ref, SCENE_FLAT);
  return (
    <div ref={ref} className={`${f.float} ${f.floatTop}`} aria-hidden="true">
      <div ref={cardRef} className={`${f.card} ${c.recap} ${seen ? c.seen : ''}`}>
        <div className={c.recapHead}>
          <span className={c.recapLabel}>Récapitulatif</span>
          <span className={c.amount}>300&nbsp;€</span>
        </div>
        <div className={c.bar}>
          <span />
        </div>
        <ul className={c.rows}>
          {PAYMENTS.map((p) => (
            <li key={p.date}>
              <span className={c.date}>{p.date}</span>
              100&nbsp;€
              <span className={`${c.status} ${p.done ? c.done : c.wait}`}>{p.done ? 'Confirmé' : 'En attente'}</span>
            </li>
          ))}
        </ul>
      </div>
      <Anchor name="coin" className={f.cornerTopRight} />
    </div>
  );
}

/** The loan is settled: the ring fills up to 3/3, then the stamp; a 3D check. Decorative. */
function SettledVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [cardRef, seen] = useSeen<HTMLDivElement>(0.5);
  useScene3D(ref, SCENE_FLAT);
  return (
    <div ref={ref} className={f.float} aria-hidden="true">
      <div ref={cardRef} className={`${c.settled} ${seen ? c.seen : ''}`}>
        <div className={c.ring}>
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" />
            <circle cx="60" cy="60" r="52" pathLength={1} />
          </svg>
          <p className={c.ringText}>
            <strong>3 / 3</strong>
            <span>confirmés</span>
          </p>
        </div>
        <span className={c.stamp}>Soldé</span>
      </div>
      <Anchor name="check" className={f.cornerRight} />
    </div>
  );
}

/**
 * Two people whose conversation is stuck (dotted line), and the trusted third person as the
 * keystone of an arch that joins them again; a 3D chat bubble where the talk resumes. Decorative.
 */
function TrioVisual() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [cardRef, seen] = useSeen<HTMLDivElement>(0.5);
  useScene3D(stageRef, SCENE_FLAT);
  // an avatar: soft shadow, white ring, then the face
  const avatar = (x: number, y: number, r: number, fill: string) => (
    <>
      <circle cx={x} cy={y + 4} r={r + 3} fill="#3d1fa0" fillOpacity=".12" />
      <circle cx={x} cy={y} r={r + 3} fill="#fff" />
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x} cy={y - r * 0.26} r={r * 0.3} fill="#fff" fillOpacity=".95" />
      <path
        d={`M${x - r * 0.54} ${y + r * 0.66}a${r * 0.54} ${r * 0.46} 0 0 1 ${r * 1.08} 0z`}
        fill="#fff"
        fillOpacity=".95"
      />
    </>
  );
  return (
    <div className={`${f.float} ${f.floatBare}`} aria-hidden="true">
      <div ref={cardRef} className={`${f.card} ${c.trio} ${seen ? c.seen : ''}`}>
        <div ref={stageRef} className={c.trioStage}>
          <svg viewBox="0 0 320 214">
            <defs>
              <linearGradient id="carnet-you" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#a98bf3" />
                <stop offset="1" stopColor="#5b35d5" />
              </linearGradient>
              <linearGradient id="carnet-other" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#6fb1f2" />
                <stop offset="1" stopColor="#2f73c9" />
              </linearGradient>
              <linearGradient id="carnet-third" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffb39f" />
                <stop offset="1" stopColor="#e8553e" />
              </linearGradient>
              <linearGradient id="carnet-arch-grad" gradientUnits="userSpaceOnUse" x1="58" y1="0" x2="262" y2="0">
                <stop offset="0" stopColor="#7c54e3" />
                <stop offset=".5" stopColor="#ef7a62" />
                <stop offset="1" stopColor="#3f8fe0" />
              </linearGradient>
            </defs>

            {/* the arch: from the third person down to each of the two */}
            <path className={`${c.link} ${c.help}`} pathLength={1} d="M160 52A102 98 0 0 0 58 150" />
            <path className={`${c.link} ${c.help}`} pathLength={1} d="M160 52A102 98 0 0 1 262 150" />
            {/* the stuck conversation; the 3D bubble sits in its middle */}
            <path className={`${c.link} ${c.stuck}`} d="M96 150H224" />

            <g className={c.person}>{avatar(58, 150, 25, 'url(#carnet-you)')}</g>
            <g className={c.person}>{avatar(262, 150, 25, 'url(#carnet-other)')}</g>
            <g className={`${c.person} ${c.third}`}>
              {avatar(160, 52, 27, 'url(#carnet-third)')}
              {/* a heart on the third person: the trust the two others place in them */}
              <circle cx="182" cy="72" r="11" fill="#fff" />
              <path
                d="M182 78.5c-4.6-3.2-6.8-5.6-6.8-8.4 0-2 1.5-3.4 3.4-3.4 1.3 0 2.5.7 3.4 1.9.9-1.2 2.1-1.9 3.4-1.9 1.9 0 3.4 1.4 3.4 3.4 0 2.8-2.2 5.2-6.8 8.4z"
                fill="#e8553e"
              />
              <rect x="88" y="91" width="144" height="25" rx="12.5" fill="#fff" fillOpacity=".9" />
              <text className={c.role} x="160" y="108">
                Tiers de confiance
              </text>
            </g>

            <text x="58" y="200">
              Toi
            </text>
            <text x="262" y="200">
              Ton proche
            </text>
          </svg>
          <Anchor name="bubble" className={c.trioBubble} />
        </div>
      </div>
    </div>
  );
}

export default function CarnetTiers() {
  useTitle('Le Carnet de prêt et le Tiers de confiance');

  return (
    <main id="contenu">
      <PageHero
        back={{ to: '/blog', label: 'Tous les guides' }}
        title="Le Carnet de prêt et le Tiers de confiance"
        lead="Retrouver ce qui a été convenu et savoir à qui parler quand la conversation devient difficile."
        visual={<HeroFloat mascot="tiers" objects={['check', 'heart', 'coin']} />}
      />
      <div className={page.body}>
        <div className={`${page.inner} ${page.stack}`}>
          <section className={page.split} aria-labelledby="carnet-suivi">
            <div className={s.side}>
              <h2 id="carnet-suivi">
                Ce que tu retrouves <span className={ui.accent}>dans le suivi</span>
              </h2>
              <RecapVisual />
            </div>
            <div className={page.splitBody}>
              <p className={s.lead}>
                Le récapitulatif rassemble le montant, les dates prévues et les remboursements suivis dans
                TilliT. Quand tu déclares un remboursement, l’autre personne peut le confirmer. Une fois
                confirmé, le versement rejoint l’historique que vous pouvez consulter tous les deux.
              </p>
              {/* the second paragraph, one card per sentence */}
              <ul className={s.pillars}>
                <li>
                  <span className={s.pillarIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <rect x="4" y="5" width="16" height="15" rx="3" />
                      <path d="M8 3v4M16 3v4M4 10h16M8.5 15l2.2 2.2 4.6-4.6" />
                    </svg>
                  </span>
                  Une fois le prêt entièrement remboursé, il laisse une trace datée dans ton Carnet personnel.
                </li>
                <li>
                  <span className={s.pillarIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                  Tu choisis si tu veux le montrer.
                </li>
                <li>
                  <span className={s.pillarIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
                      <path d="M4 4l16 16" />
                    </svg>
                  </span>
                  Il retrace les remboursements confirmés et n’attribue aucune note.
                </li>
              </ul>
            </div>
          </section>

          <section className={`${page.split} ${s.band}`} aria-labelledby="carnet-solde">
            <div className={s.side}>
              <h2 id="carnet-solde">
                Quand le prêt <span>est soldé</span>
              </h2>
              <SettledVisual />
            </div>
            <div className={`${page.splitBody} ${s.onDark}`}>
              <p className={s.lead}>
                Après confirmation du dernier remboursement, le prêt apparaît comme soldé dans le parcours. Le
                récapitulatif permet ensuite de retrouver les dates et les versements confirmés. Si un
                versement est encore en attente de confirmation, vérifiez ensemble qu’il a bien été reçu.
              </p>
              <img
                className={c.party}
                src={MASCOTS.celebration.src}
                alt=""
                width={MASCOTS.celebration.width}
                height={MASCOTS.celebration.height}
                loading="lazy"
                decoding="async"
              />
            </div>
          </section>

          <section className={page.split} aria-labelledby="carnet-tiers">
            <div className={s.side}>
              <h2 id="carnet-tiers">
                Si vous avez besoin d’en parler <span className={ui.accent}>à trois</span>
              </h2>
              <TrioVisual />
            </div>
            <div className={page.splitBody}>
              <p className={s.lead}>
                Vous choisissez ensemble une personne de confiance et lui demandez si elle accepte ce rôle. Si
                le dialogue se bloque, vous pouvez faire appel à elle. Dans TilliT Note, vous décidez ensemble
                de ce que vous lui communiquez, par exemple la durée du prêt.
              </p>
              <p>Le tiers peut aider à reprendre contact et à parler d’un échéancier possible.</p>
              <MessageCard
                label="Par exemple"
                message="On a du mal à se reparler du prêt. Est-ce que tu pourrais nous aider à trouver un moment pour en discuter ?"
                className={c.example}
              />
              <p>
                Son rôle se limite à faciliter la discussion. Si le tiers vous aide à reprendre contact mais
                qu’aucun nouvel échéancier ne se dégage, consulte la marche à suivre en cas de
                non-remboursement.
              </p>
            </div>
          </section>

          <div className={c.cta}>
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
