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
import CarnetBook from './CarnetBook';

/** The loan is settled: the ring fills up to 5/5, then the stamp; a 3D check. Decorative. */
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
            <strong>5 / 5</strong>
            <span>confirmés</span>
          </p>
        </div>
        <span className={c.stamp}>Terminés · 0&nbsp;€ restant</span>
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
            </div>
            <div className={page.splitBody}>
              <p className={s.lead}>
                Vous retrouvez tous les deux le montant prêté, ce qu’il reste à rembourser, les dates prévues et
                l’historique des versements.
              </p>
              {/* the three statuses of a repayment */}
              <ul className={s.pillars}>
                <li>
                  <span className={s.pillarIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <rect x="4" y="5" width="16" height="15" rx="3" />
                      <path d="M8 3v4M16 3v4M4 10h16M8.5 15l2.2 2.2 4.6-4.6" />
                    </svg>
                  </span>
                  À confirmer : un remboursement déclaré ne change pas le montant restant.
                </li>
                <li>
                  <span className={s.pillarIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                  À venir : chacun voit les dates et les montants prévus.
                </li>
                <li>
                  <span className={s.pillarIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
                      <path d="M4 4l16 16" />
                    </svg>
                  </span>
                  Confirmé : la personne qui a reçu le versement l’a confirmé. Il apparaît dans votre historique.
                </li>
              </ul>
              <p className={s.lead}>
                Quand tu déclares un remboursement, ton proche reçoit une notification. Si c’est toi qui as reçu
                l’argent et que ton proche ne l’a pas déclaré, tu peux noter le versement toi-même. Il apparaît
                comme confirmé des deux côtés et ton proche est prévenu, sans avoir à confirmer une deuxième fois.
              </p>
            </div>
            <CarnetBook />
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
                Une fois le dernier paiement confirmé, le prêt passe dans « Terminés ». Le solde est de 0&nbsp;€ et
                le détail garde le montant de départ, les dates et l’historique des remboursements confirmés.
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
                Le tiers de confiance est facultatif. Le prêteur peut proposer une personne que vous connaissez
                tous les deux. Son ajout demande l’accord de l’emprunteur.
              </p>
              <p>
                Le tiers peut voir quelles échéances n’ont pas été réglées et à quelle date elles étaient prévues.
                Par exemple, il peut voir que la cinquième mensualité, prévue le 3 juillet, reste impayée le
                25 juillet. Le reste du carnet reste accessible aux deux proches.
              </p>
              <MessageCard
                label="Par exemple"
                message="On a du mal à se reparler du prêt. Est-ce que tu pourrais nous aider à trouver un moment pour en discuter ?"
                className={c.example}
              />
              <p>
                Son accès prend fin quand le désaccord est réglé. Il aide à reprendre le dialogue, sans décider à
                votre place.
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
