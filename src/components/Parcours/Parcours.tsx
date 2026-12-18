import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import styles from './Parcours.module.css';
import ui from '../ui/ui.module.css';
import Arrow from '../ui/Arrow';
import PhoneScreen, { preview } from './PhoneScreen';
import MoneyFlow from '../MoneyFlow/MoneyFlow';
import { LeonieAvatar, ThomasAvatar } from '../MoneyFlow/Avatars';
import { canSkip, reduce, START, stepOf, type Action, type Demo, type Person, type Role } from './demo';
import { STAMP_PATH } from '../../lib/stamp';

type Step = {
  tone: 'violet' | 'coral' | 'blue' | 'green';
  tag: string;
};

const STEPS: Step[] = [
  { tone: 'violet', tag: 'Proposition' },
  { tone: 'coral', tag: 'Accord' },
  { tone: 'blue', tag: 'Versement' },
  { tone: 'green', tag: 'Remboursements' },
];

const ROLES: { id: Role; label: string }[] = [
  { id: 'lend', label: 'Je prête' },
  { id: 'borrow', label: 'J’emprunte' },
];

const PEOPLE: Person[] = ['Thomas', 'Léonie'];

/** Steps 01 and 02 depend on who starts: the proposal, then the other one's answer. */
const OPENING: Record<Person, { title: string; quote: string }[]> = {
  Thomas: [
    { title: 'Thomas propose de prêter', quote: 'Je te prête 500 €. Ça te va de me les rendre le 12 juin ?' },
    { title: 'Léonie propose un autre rythme', quote: 'Plutôt 100 € par mois pendant cinq mois ?' },
  ],
  Léonie: [
    { title: 'Léonie demande à emprunter', quote: 'Tu peux me dépanner de 500 € ? Je te les rends le 12 juin.' },
    { title: 'Thomas propose un autre rythme', quote: 'Plutôt 100 € par mois pendant cinq mois ?' },
  ],
};

/** Below this width the steps are a row to swipe, under the phone. */
const MOBILE_QUERY = '(max-width: 900px)';

/** French spacing: "?", "!" and "€" never start a line on their own. */
const nb = (s: string) => s.replace(/ ([?!€])/g, ' $1');

function Stamp({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={`${styles.stamp} ${className ?? ''}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d={STAMP_PATH} />
      </svg>
      <span>{children}</span>
    </span>
  );
}

/** A sentence of the person who speaks at that step, with their face. */
function Chat({ who, quote }: { who: Person; quote: string }) {
  const Avatar = who === 'Thomas' ? ThomasAvatar : LeonieAvatar;
  return (
    <blockquote className={`${styles.perspective} ${styles.chat}`}>
      <Avatar className={styles.chatAvatar} />
      <div>
        <strong>{who}</strong>
        <p>«&nbsp;{nb(quote)}&nbsp;»</p>
      </div>
    </blockquote>
  );
}

type Props = {
  /** the side of the loan the home page is read from (shared with the hero and the examples) */
  role: Role;
  onRole: (role: Role) => void;
};

export default function Parcours({ role, onRole }: Props) {
  const stepsRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  // the step being read (scroll, swipe or the 01–04 buttons)
  const [active, setActive] = useState(0);
  // `role` is the toggle and the colour of the stage; `screenRole` follows once the phone
  // has turned around.
  const [screenRole, setScreenRole] = useState<Role>(role);
  // the loan played by the visitor; changing side never resets it
  const [demo, setDemo] = useState<Demo>(START);
  // while the page scrolls to a step on its own, the scroll does not drive the phone
  const lockUntil = useRef(0);

  const cards = () => [...(stepsRef.current?.children ?? [])] as HTMLElement[];

  // The step being read drives the phone: the one that has reached the middle of the
  // window (desktop), or the one in view in the row (mobile).
  useEffect(() => {
    const track = stepsRef.current;
    if (!track) return;
    const mobile = window.matchMedia(MOBILE_QUERY);
    let frame = 0;
    const sync = () => {
      frame = 0;
      if (performance.now() < lockUntil.current) return;
      const els = cards();
      if (!els.length) return;
      let next = 0;
      if (mobile.matches) {
        const first = els[0].offsetLeft;
        els.forEach((el, i) => {
          if (
            Math.abs(el.offsetLeft - first - track.scrollLeft) <
            Math.abs(els[next].offsetLeft - first - track.scrollLeft)
          )
            next = i;
        });
      } else {
        els.forEach((el, i) => {
          if (el.getBoundingClientRect().top <= window.innerHeight * 0.52) next = i;
        });
      }
      setActive(next);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    track.addEventListener('scroll', queue, { passive: true });
    mobile.addEventListener('change', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      track.removeEventListener('scroll', queue);
      mobile.removeEventListener('change', queue);
    };
  }, []);

  const goTo = (index: number) => {
    const track = stepsRef.current;
    const els = cards();
    if (!track || !els[index]) return;
    setActive(index);
    lockUntil.current = performance.now() + 900;
    if (window.matchMedia(MOBILE_QUERY).matches) {
      track.scrollTo({ left: els[index].offsetLeft - els[0].offsetLeft, behavior: 'smooth' });
    } else {
      els[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // An action of the demo: the loan moves on, and the step that follows comes into view.
  const dispatch = (action: Action) => {
    const next = reduce(demo, action);
    setDemo(next);
    if (stepOf(next.phase) !== active) goTo(stepOf(next.phase));
  };

  // Changing side (here or in another section) turns the phone around: the screen is swapped
  // while it is edge-on.
  const pick = (next: Role) => {
    if (next !== role) onRole(next);
  };
  useEffect(() => {
    if (role !== screenRole) turnTo(role);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);
  const turnTo = (next: Role) => {
    const spin = spinRef.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!spin || still || !spin.animate) {
      setScreenRole(next);
      return;
    }
    spin.getAnimations().forEach((a) => a.cancel());
    spin
      .animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(90deg)' }], {
        duration: 260,
        easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)',
      })
      .finished.then(() => {
        setScreenRole(next);
        spin.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(0deg)' }], {
          duration: 560,
          easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.25)',
        });
      })
      .catch(() => {
        /* cancelled by a newer turn, which sets the screen itself */
      });
  };

  // With a mouse, the phone leans towards the pointer (the angles are read by the CSS)
  const lean = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    el.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
  };
  const rest = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty('--ry');
    e.currentTarget.style.removeProperty('--rx');
  };

  // The phone plays the loan on its own step; on another step it shows a preview, without actions.
  const live = active === stepOf(demo.phase);
  const shown = live ? demo : preview(active, demo.initiator);
  const opening = OPENING[demo.initiator];
  const sideLabel = role === 'lend' ? 'Côté prêteur' : 'Côté emprunteur';

  return (
    <section className={styles.band} id="parcours" data-role={role} aria-labelledby="parcours-title">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>Comment ça marche</p>
          <h2 id="parcours-title" className={styles.title}>
            Un prêt en <span className={styles.accent}>4&nbsp;étapes</span>
          </h2>
          <p className={styles.introText}>
            Essaie la démo ci-dessous. Léonie a besoin de 500&nbsp;€ pour sa voiture. Thomas peut l’aider.
          </p>
        </div>

        <div className={styles.layout}>
          {/* --- The app: the side seen, who starts, and the phone --- */}
          <aside
            className={styles.stage}
            aria-label="Démonstration de l’application"
            onPointerMove={lean}
            onPointerLeave={rest}
          >
            <div className={styles.stageArt} aria-hidden="true" />

            <div className={styles.stageChoices}>
              <div className={styles.mode} role="group" aria-label="Téléphone affiché">
                <span className={styles.modeThumb} aria-hidden="true" />
                {ROLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`${styles.modeBtn} ${role === s.id ? styles.modeBtnActive : ''}`}
                    aria-pressed={role === s.id}
                    onClick={() => pick(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <fieldset className={styles.initiator}>
                <legend>Qui lance la proposition&nbsp;?</legend>
                {PEOPLE.map((p) => (
                  <label key={p}>
                    <input
                      type="radio"
                      name="demo-initiator"
                      checked={demo.initiator === p}
                      onChange={() => {
                        setDemo(reduce(demo, { type: 'pickInitiator', initiator: p }));
                        if (active !== 0) goTo(0);
                      }}
                    />
                    {p}
                  </label>
                ))}
              </fieldset>
            </div>

            {/* Phone in CSS 3D, like the hero: float = idle movement, spin = turn when the
                side changes, phone = tilt and lean towards the pointer. */}
            <div className={styles.phoneWrap}>
              <div className={styles.phoneFloat}>
                <div className={styles.phoneSpin} ref={spinRef}>
                  <div className={styles.phone}>
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <span key={i} className={styles.phoneLayer} style={{ ['--i' as string]: i }} />
                    ))}
                    <div className={styles.phoneFace}>
                      <div className={styles.bezel}>
                        <PhoneScreen
                          key={`${active}-${screenRole}-${shown.phase}`}
                          demo={shown}
                          step={active}
                          role={screenRole}
                          interactive={live}
                          dispatch={dispatch}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <span className={styles.phoneShadow} aria-hidden="true" />
            </div>

            <nav className={styles.jump} aria-label="Étapes de la démonstration">
              {STEPS.map((s, i) => (
                <button
                  key={s.tag}
                  type="button"
                  className={`${styles.jumpBtn} ${styles[s.tone]} ${i === active ? styles.jumpBtnActive : ''}`}
                  aria-label={`Étape ${i + 1}. ${s.tag}`}
                  aria-current={i === active ? 'step' : undefined}
                  onClick={() => goTo(i)}
                >
                  {String(i + 1).padStart(2, '0')}
                </button>
              ))}
            </nav>

            <p className="sr-only" role="status">
              {sideLabel}, étape {active + 1} sur 4{live ? '' : ', aperçu'}.
            </p>
          </aside>

          <p className={styles.hint}>Balaye à gauche ou à droite, ou choisis une étape.</p>

          {/* --- The four steps --- */}
          <div className={styles.steps} ref={stepsRef}>
            <article className={`${styles.step} ${styles.violet} ${active === 0 ? styles.stepActive : ''}`}>
              <p className={styles.count}>
                <Stamp>01</Stamp>
                <span className={styles.tag}>Proposition</span>
                <span className={styles.time}>2 min</span>
              </p>
              <h3 className={styles.stepTitle}>{opening[0].title}</h3>
              <p className={styles.text}>Le prêt de 500&nbsp;€ sert à réparer la voiture de Léonie.</p>
              <Chat who={demo.initiator} quote={opening[0].quote} />
            </article>

            <article className={`${styles.step} ${styles.coral} ${active === 1 ? styles.stepActive : ''}`}>
              <p className={styles.count}>
                <Stamp>02</Stamp>
                <span className={styles.tag}>Accord</span>
              </p>
              <h3 className={styles.stepTitle}>{opening[1].title}</h3>
              <p className={styles.text}>
                {demo.initiator} propose un remboursement en une fois. {demo.initiator === 'Thomas' ? 'Léonie' : 'Thomas'}{' '}
                propose 100&nbsp;€ par mois pendant cinq mois. Dans les deux plans, le premier paiement est prévu le
                12&nbsp;juin.
              </p>
              <Chat who={demo.initiator === 'Thomas' ? 'Léonie' : 'Thomas'} quote={opening[1].quote} />
            </article>

            <article className={`${styles.step} ${styles.blue} ${active === 2 ? styles.stepActive : ''}`}>
              <p className={styles.count}>
                <Stamp>03</Stamp>
                <span className={styles.tag}>Versement</span>
              </p>
              <h3 className={styles.stepTitle}>Le virement se fait entre vous</h3>
              <p className={styles.text}>
                L’accord fixe les dates. Le virement reste à faire&nbsp;: Thomas verse les 500&nbsp;€ directement à
                Léonie, hors de tillit.
              </p>
              <MoneyFlow inline />
              <p className={styles.text}>
                Au départ, le prêteur indique qu’il a versé l’argent&nbsp;; l’emprunteur confirme l’avoir reçu. Pour
                les remboursements, c’est l’inverse quand l’emprunteur déclare un versement.
              </p>
            </article>

            <article className={`${styles.step} ${styles.green} ${active === 3 ? styles.stepActive : ''}`}>
              <p className={styles.count}>
                <Stamp>04</Stamp>
                <span className={styles.tag}>Remboursements</span>
              </p>
              <h3 className={styles.stepTitle}>Vous suivez les remboursements</h3>
              <p className={styles.text}>
                Léonie déclare avoir envoyé 100&nbsp;€. Thomas confirme les avoir reçus&nbsp;: le carnet se met à jour
                pour vous deux.
              </p>
              <p className={styles.text}>
                Si Léonie a remboursé sans le déclarer, Thomas peut le déclarer lui-même dès qu’il a reçu l’argent.
                Léonie est prévenue, et ça vaut pour vous deux&nbsp;: pas besoin d’une deuxième confirmation.
              </p>
              <div className={styles.stepLinks}>
                {canSkip(demo) && (
                  <button type="button" className={styles.startBtn} onClick={() => dispatch({ type: 'skipMonths' })}>
                    Simuler quelques mois de remboursements
                  </button>
                )}
                <Link to="/recours" className={ui.textLink}>
                  Si ça coince
                </Link>
              </div>
            </article>
          </div>
        </div>

        <div className={styles.cta}>
          <Link to="/liste-attente" className={ui.btn}>
            Être prévenu du lancement
            <span className={ui.btnArrow}>
              <Arrow />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
