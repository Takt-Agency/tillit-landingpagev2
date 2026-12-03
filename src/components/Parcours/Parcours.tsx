import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import styles from './Parcours.module.css';
import PhoneScreen from './PhoneScreen';
import { DEFAULT_LOAN, money, plan, type Loan, type Role } from './loan';
import { STAMP_PATH } from '../../lib/stamp';

type Step = {
  id: string;
  tone: 'violet' | 'coral' | 'blue' | 'green';
  tag: string;
  title: string;
  body: string[];
};

const STEPS: Step[] = [
  {
    id: 'accord',
    tone: 'violet',
    tag: 'Avant le virement',
    title: 'On se met d’accord.',
    body: [
      'Tu choisis ton proche, le montant et les dates de remboursement, puis tu envoies ta proposition ou ta demande.',
    ],
  },
  {
    id: 'demarrage',
    tone: 'coral',
    tag: 'À valider',
    title: 'Une proposition à valider.',
    body: [
      'La personne qui reçoit la proposition ou la demande voit le récapitulatif. Elle peut accepter, proposer une modification ou refuser.',
      'Quand vous êtes d’accord, le prêteur vire l’argent directement à son proche. Ensuite, chacun confirme dans TilliT que l’argent a été envoyé ou reçu.',
    ],
  },
  {
    id: 'remboursements',
    tone: 'blue',
    tag: 'Rappels automatiques',
    title: 'On suit les remboursements.',
    body: [
      'L’emprunteur déclare chaque versement. Le prêteur confirme sa réception. Vous voyez tous les deux le même suivi.',
    ],
  },
  {
    id: 'solde',
    tone: 'green',
    tag: 'Dernier remboursement',
    title: 'C’est soldé.',
    body: ['Une fois le dernier remboursement confirmé, le prêt est marqué comme remboursé pour vous deux.'],
  },
];

const SIDES: { id: Role; label: string; starter: string }[] = [
  { id: 'lend', label: 'Je prête', starter: 'Si le prêteur propose' },
  { id: 'borrow', label: 'J’emprunte', starter: 'Si l’emprunteur propose' },
];

/** Below this width the steps are a row to swipe, under the phone. */
const MOBILE_QUERY = '(max-width: 900px)';

/** What each step means for the side being shown. */
function perspectives(role: Role, loan: Loan): string[] {
  const p = plan(loan);
  const contact = role === 'lend' ? loan.borrower : loan.lender;
  return role === 'lend'
    ? [
        `Tu proposes de prêter ${money(p.total)} à ${contact}.`,
        `${contact} vérifie ta proposition. Si vous êtes d’accord, tu lui envoies l’argent directement. Vous confirmez ensuite l’envoi et la réception dans TilliT.`,
        `${contact} a déclaré ${money(p.next)}. Tu confirmes le versement quand il apparaît sur ton compte.`,
        'Tu retrouves le récapitulatif du prêt et tous les remboursements confirmés.',
      ]
    : [
        `Tu prépares ta demande de ${money(p.total)} à ${contact} et proposes les dates de remboursement.`,
        `${contact} vérifie ta demande. Si vous êtes d’accord, cette personne t’envoie l’argent directement. Vous confirmez ensuite l’envoi et la réception dans TilliT.`,
        `Tu déclares ton versement de ${money(p.next)}. Tu vois qu’il attend la confirmation de ${contact}.`,
        'Le prêt est terminé. Tu retrouves son historique dans ton Carnet de prêt.',
      ];
}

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

export default function Parcours() {
  const stepsRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // `role` is the toggle and the colour of the stage; `screenRole` follows once the phone
  // has turned around.
  const [role, setRole] = useState<Role>('lend');
  const [screenRole, setScreenRole] = useState<Role>('lend');
  const [loan, setLoan] = useState<Loan>(DEFAULT_LOAN);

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
    if (window.matchMedia(MOBILE_QUERY).matches) {
      track.scrollTo({ left: els[index].offsetLeft - els[0].offsetLeft, behavior: 'smooth' });
    } else {
      els[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Changing side turns the phone around: the screen is swapped while it is edge-on.
  const pick = (next: Role) => {
    if (next === role) return;
    setRole(next);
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

  const person = role === 'lend' ? loan.lender : loan.borrower;
  const sideLabel = role === 'lend' ? 'Côté prêteur' : 'Côté emprunteur';
  const texts = perspectives(role, loan);

  return (
    <section className={styles.band} id="parcours" data-role={role} aria-labelledby="parcours-title">
      <div className={styles.inner}>
        <h2 id="parcours-title" className={styles.title}>
          Un prêt en <span className={styles.accent}>4 étapes</span>
        </h2>

        <div className={styles.layout}>
          {/* --- The app, which follows the step being read --- */}
          <aside
            className={styles.stage}
            aria-label="Aperçu de l’application"
            onPointerMove={lean}
            onPointerLeave={rest}
          >
            <div className={styles.stageArt} aria-hidden="true" />

            <div className={styles.mode} role="group" aria-label="Point de vue">
              <span className={styles.modeThumb} aria-hidden="true" />
              {SIDES.map((s) => (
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
                          key={`${active}-${screenRole}`}
                          step={active}
                          role={screenRole}
                          loan={loan}
                          onLoan={(patch) => setLoan((l) => ({ ...l, ...patch }))}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <span className={styles.phoneShadow} aria-hidden="true" />
            </div>

            <nav className={styles.jump} aria-label="Les quatre étapes">
              {STEPS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  className={`${styles.jumpBtn} ${styles[s.tone]} ${i === active ? styles.jumpBtnActive : ''}`}
                  aria-label={`Étape ${i + 1} : ${s.title.replace(/\.$/, '')}`}
                  aria-current={i === active ? 'step' : undefined}
                  onClick={() => goTo(i)}
                >
                  {String(i + 1).padStart(2, '0')}
                </button>
              ))}
            </nav>

            <p className="sr-only" role="status">
              {sideLabel}, étape {active + 1} sur quatre.
            </p>
          </aside>

          <p className={styles.hint}>Balaye à gauche ou à droite, ou choisis une étape.</p>

          {/* --- The four steps --- */}
          <div className={styles.steps} ref={stepsRef}>
            {STEPS.map((s, i) => (
              <article
                key={s.id}
                id={s.id}
                className={`${styles.step} ${styles[s.tone]} ${i === active ? styles.stepActive : ''}`}
              >
                <p className={styles.count}>
                  <Stamp>{String(i + 1).padStart(2, '0')}</Stamp>
                  <span className={styles.tag}>{s.tag}</span>
                </p>
                <h3 className={styles.stepTitle}>{s.title}</h3>
                {s.body.map((text) => (
                  <p key={text} className={styles.text}>
                    {text}
                  </p>
                ))}

                {i === 0 && (
                  <div className={styles.starts} role="group" aria-label="Qui lance le prêt ?">
                    {SIDES.map((side) => (
                      <button
                        key={side.id}
                        type="button"
                        className={styles.startBtn}
                        aria-pressed={role === side.id}
                        onClick={() => {
                          pick(side.id);
                          goTo(0);
                        }}
                      >
                        {side.starter}
                      </button>
                    ))}
                  </div>
                )}

                <div className={styles.perspective}>
                  <strong>
                    {sideLabel} · {person}
                  </strong>
                  <p>{texts[i]}</p>
                </div>

                {i === 2 && (
                  <details className={styles.details}>
                    <summary>Et si un imprévu arrive ?</summary>
                    <p>
                      Si tu sais que tu ne pourras pas payer à temps, préviens ton proche avant
                      l’échéance. Indique le versement concerné et propose une date que tu penses
                      pouvoir tenir.
                    </p>
                    <p>
                      Par exemple, Léonie écrit à Thomas&nbsp;: «&nbsp;Je ne pourrai pas verser les
                      100&nbsp;€ le 12 juin. Est-ce que le 25 juin te conviendrait&nbsp;?&nbsp;»
                    </p>
                    <p>
                      Thomas peut accepter, proposer une autre date ou refuser. Tant que vous n’avez
                      pas tous les deux accepté le changement, la date prévue reste le 12 juin. S’il
                      accepte le 25, la nouvelle date apparaît dans le suivi pour vous deux.
                    </p>
                  </details>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
