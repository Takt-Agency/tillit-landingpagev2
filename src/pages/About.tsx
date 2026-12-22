import { useRef } from 'react';
import { Link } from 'react-router-dom';
import page from './Page.module.css';
import a from './About.module.css';
import s from './Story.module.css';
import ui from '../components/ui/ui.module.css';
import Arrow from '../components/ui/Arrow';
import PageHero from '../components/PageHero/PageHero';
import { Anchor, HeroFloat, SCENE, SCENE_FLAT, float3d as f } from '../components/Float3D/Float3D';
import { useTitle } from '../components/ui/useTitle';
import { useSeen } from '../components/ui/useSeen';
import { useScene3D } from '../components/ui/useScene3D';
import { MASCOTS } from '../components/ui/mascots';

/** Where tillit comes from: a lender asks for the money back and each one remembers it differently. A 3D clock on the corner. Decorative. */
function ChatVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [cardRef, seen] = useSeen<HTMLDivElement>(0.4);
  useScene3D(ref, SCENE_FLAT);
  return (
    <div ref={ref} className={f.float} aria-hidden="true">
      <div ref={cardRef} className={`${f.card} ${a.chat} ${seen ? a.seen : ''}`}>
        <div className={`${a.row} ${a.rowOut}`}>
          <span className={a.avatar} />
          <p className={a.msg}>Tu peux me rendre les 150&nbsp;€ que je t’ai prêtés&nbsp;?</p>
        </div>
        <div className={`${a.row} ${a.rowIn}`}>
          <span className={a.avatar} />
          <p className={a.msg}>Tu veux en faire quoi&nbsp;?</p>
        </div>
        <div className={`${a.row} ${a.rowOut} ${a.rowTyping}`}>
          <span className={a.avatar} />
          <span className={a.typing}>
            <i />
            <i />
            <i />
          </span>
        </div>
      </div>
      <Anchor name="clock" className={f.cornerLeft} />
    </div>
  );
}

/**
 * "tillit" reads the same both ways: six letters around a mirror, arcs joining each
 * letter to its twin, and a 3D heart for what the word means.
 */
function WordVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [cardRef, seen] = useSeen<HTMLDivElement>(0.5);
  useScene3D(ref, SCENE_FLAT);
  return (
    <div ref={ref} className={`${f.float} ${f.floatLow}`}>
      <div ref={cardRef} className={`${f.card} ${a.wordCard} ${seen ? a.seen : ''}`}>
        <p className={a.srOnly} lang="no">
          tillit
        </p>
        <div className={a.letters} aria-hidden="true">
          {[...'tillit'].map((ch, i) => (
            <span key={i} className={a.letter} data-pair={Math.min(i, 5 - i)} data-half={i < 3 ? 'a' : 'b'}>
              {ch}
            </span>
          ))}
          <span className={a.axis} />
        </div>
        {/* letters are centred at x = 25, 75, 125 | 175, 225, 275 */}
        <svg className={a.arcs} viewBox="0 0 300 62" aria-hidden="true">
          <defs>
            <linearGradient id="about-arc-grad" gradientUnits="userSpaceOnUse" x1="25" y1="0" x2="275" y2="0">
              <stop offset="0" stopColor="#5b35d5" />
              <stop offset="1" stopColor="#ef6f5c" />
            </linearGradient>
          </defs>
          <path pathLength={1} d="M125 8Q150 34 175 8" />
          <path pathLength={1} d="M75 8Q150 70 225 8" />
          <path pathLength={1} d="M25 8Q150 106 275 8" />
        </svg>
        <p className={a.meaning} aria-hidden="true">
          «&nbsp;confiance&nbsp;»<span>norvégien · suédois</span>
        </p>
      </div>
      <Anchor name="heart" className={f.cornerRight} />
    </div>
  );
}

/** Closing illustration: the mascot in love, between the coin and the check. */
function ClosingVisual() {
  const ref = useRef<HTMLDivElement>(null);
  useScene3D(ref, SCENE);
  return (
    <div ref={ref} className={`${f.stage} ${a.closingStage}`} aria-hidden="true">
      <span className={a.closingRing} />
      <img
        className={a.closingMascot}
        src={MASCOTS['coup-de-coeur'].src}
        alt=""
        width={MASCOTS['coup-de-coeur'].width}
        height={MASCOTS['coup-de-coeur'].height}
        loading="lazy"
        decoding="async"
      />
      <Anchor name="check" className={a.closingCheck} />
      <Anchor name="coin" className={a.closingCoin} />
    </div>
  );
}

export default function About() {
  useTitle('Qui sommes-nous ?');

  return (
    <main id="contenu">
      <PageHero
        title="Qui sommes-nous ?"
        lead="tillit est une application gratuite pour organiser et suivre un prêt d’argent entre proches."
        visual={<HeroFloat mascot="confiante" objects={['bubble', 'heart', 'coin']} />}
      />

      <div className={page.body}>
        <div className={`${page.inner} ${page.stack}`}>
          <section className={page.split} aria-labelledby="about-why">
            <div className={s.side}>
              <h2 id="about-why">
                La création de <span className={ui.accent}>tillit</span>
              </h2>
              <ChatVisual />
            </div>
            <div className={page.splitBody}>
              <p className={s.lead}>
                Tout est parti de prêts entre proches qui se sont mal passés. Même quand on se fait confiance,
                on peut retenir deux dates différentes. Quand vient le moment d’en reparler, chacun se souvient
                de ce qu’il avait compris.
              </p>
              <p>
                Prêter, c’est un geste de confiance. Se mettre d’accord sur la suite, c’est une façon de prendre
                soin de la relation.
              </p>
              <ul className={s.pillars}>
                <li>
                  <span className={s.pillarIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <rect x="4" y="5" width="16" height="15" rx="3" />
                      <path d="M8 3v4M16 3v4M4 10h16M8.5 15l2.2 2.2 4.6-4.6" />
                    </svg>
                  </span>
                  La personne qui emprunte peut proposer un rythme qu’elle peut tenir.
                </li>
                <li>
                  <span className={s.pillarIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="8.5" />
                      <path d="M12 7.5V12l3 2" />
                    </svg>
                  </span>
                  Celle qui prête sait quand elle pourra compter sur cet argent.
                </li>
                <li>
                  <span className={s.pillarIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15A2.5 2.5 0 0 1 5 12.5z" />
                      <path d="M9 9.5h6" />
                    </svg>
                  </span>
                  Et si un imprévu arrive, chacun sait de quoi parler.
                </li>
              </ul>
            </div>
          </section>

          <section className={`${page.split} ${s.band}`} aria-labelledby="about-name">
            <div className={s.side}>
              <h2 id="about-name">
                D’où vient <span>le nom ?</span>
              </h2>
              <WordVisual />
            </div>
            <div className={`${page.splitBody} ${s.onDark}`}>
              <p className={s.lead}>
                Tillit signifie <span className={s.mark}>« confiance »</span> en norvégien et en suédois. C’est
                le mot qu’on a choisi pour rappeler ce qui permet de prêter à un proche.
              </p>
              <p>
                tillit se lit dans les deux sens, comme « kayak ». Ce palindrome rappelle que chacun peut
                retrouver le même accord.
              </p>
              <p className={page.sources}>
                <a href="https://naob.no/ordbok/tillit" target="_blank" rel="noopener noreferrer">
                  Dictionnaire de l’Académie norvégienne
                </a>{' '}
                ·{' '}
                <a
                  href="https://dictionary.cambridge.org/sv/ordbok/svenska-engelska/tillit"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Dictionnaire suédois de Cambridge
                </a>
              </p>
            </div>
          </section>

          <section className={`${page.closing} ${a.closing}`} aria-labelledby="about-closing">
            <div className={a.closingText}>
              <h2 id="about-closing">
                À quoi sert <span>tillit ?</span>
              </h2>
              <p>
                Vous fixez le montant et les dates, puis vous suivez ensemble les remboursements déclarés et
                confirmés. Vous vous versez l’argent directement, hors de l’application.
              </p>
              <Link to="/#parcours" className={ui.btnLight}>
                Voir un prêt en 4 étapes
                <span className={ui.btnArrow}>
                  <Arrow />
                </span>
              </Link>
            </div>
            <ClosingVisual />
          </section>
        </div>
      </div>
    </main>
  );
}
