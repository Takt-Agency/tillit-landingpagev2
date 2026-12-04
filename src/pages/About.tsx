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

/** The paradox of the first paragraph as a conversation, a 3D clock on the corner ("quand ?"). Decorative. */
function ChatVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [cardRef, seen] = useSeen<HTMLDivElement>(0.4);
  useScene3D(ref, SCENE_FLAT);
  return (
    <div ref={ref} className={f.float} aria-hidden="true">
      <div ref={cardRef} className={`${f.card} ${a.chat} ${seen ? a.seen : ''}`}>
        <div className={`${a.row} ${a.rowOut}`}>
          <span className={a.avatar} />
          <p className={a.msg}>Tu penses pouvoir me rembourser quand&nbsp;?</p>
        </div>
        <div className={`${a.row} ${a.rowIn}`}>
          <span className={a.avatar} />
          <p className={a.msg}>Tu ne me fais pas confiance&nbsp;?</p>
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
    <div ref={ref} className={f.float}>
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
  useTitle('Pourquoi TilliT ?');

  return (
    <main id="contenu">
      <PageHero
        eyebrow="Qui sommes-nous ?"
        title="On se fait confiance. On en parle."
        lead="On a créé TilliT pour qu’un prêt entre proches reste un geste d’entraide, du premier virement au dernier remboursement."
        visual={<HeroFloat mascot="confiante" objects={['bubble', 'heart', 'coin']} />}
      />

      <div className={page.body}>
        <div className={`${page.inner} ${page.stack}`}>
          <section className={page.split} aria-labelledby="about-why">
            <div className={s.side}>
              <h2 id="about-why">
                Pourquoi TilliT <span className={ui.accent}>existe</span>
              </h2>
              <ChatVisual />
            </div>
            <div className={page.splitBody}>
              <p className={s.lead}>
                On prête à un proche parce qu’on lui fait confiance. Mais dès qu’on demande « Tu penses
                pouvoir me rembourser quand ? », on peut entendre « Tu ne me fais pas confiance ? » C’est ce
                paradoxe qui nous a donné envie de créer TilliT.
              </p>
              <p>Fixer le montant et les dates ensemble, c’est une façon de respecter l’autre.</p>
              {/* the rest of the paragraph, one card per sentence */}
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
                D’où vient <span>le nom ?</span>
              </h2>
              <WordVisual />
            </div>
            <div className={`${page.splitBody} ${s.onDark}`}>
              <p className={s.lead}>
                Tillit signifie <span className={s.mark}>« confiance »</span> en norvégien et en suédois. Le
                dictionnaire de l’Académie norvégienne le rattache à un mot du vieux norrois qui évoquait le
                regard et l’estime. C’est cet égard pour l’autre qu’on veut garder quand on parle d’argent.
              </p>
              <p>
                Le mot se lit dans les deux sens, comme « kayak ». On y voit les deux côtés d’un même prêt :
                chacun doit pouvoir dire ce qui lui convient et retrouver le même accord.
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
                Le problème n’est jamais l’argent. <span>C’est le flou autour.</span>
              </h2>
              <p>
                Prêter de l’argent à un proche, c’est un geste d’amitié. Le cadre qu’on met autour, c’est un
                geste de respect.
              </p>
              <Link to="/liste-attente" className={ui.btnLight}>
                Être prévenu du lancement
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
