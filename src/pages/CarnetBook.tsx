import { useRef, useState } from 'react';
import c from './CarnetTiers.module.css';
import { Anchor, SCENE_FLAT, float3d as f } from '../components/Float3D/Float3D';
import { MASCOTS, type MascotName } from '../components/ui/mascots';
import { useScene3D } from '../components/ui/useScene3D';

/** Status of an instalment in the booklet. */
type Due = 'avenir' | 'aconfirmer' | 'confirme' | 'retard';

/** Status of a whole loan, shown as a pill like in the app (3.2). */
type LoanStatus = 'cours' | 'retard' | 'rembourse';

type Loan = {
  id: string;
  with: string;
  side: 'lend' | 'borrow';
  number: string;
  since: string;
  amount: number;
  status: LoanStatus;
  schedule: { date: string; amount: number; state: Due }[];
};

// Four fictitious loans of Thomas: two as the lender, two as the borrower.
const LOANS: Loan[] = [
  {
    id: 'leonie',
    with: 'Léonie',
    side: 'lend',
    number: 'TL-0500',
    since: '12 mai',
    amount: 500,
    status: 'cours',
    schedule: ['12 juin', '12 juillet', '12 août', '12 septembre', '12 octobre'].map((date) => ({
      date,
      amount: 100,
      state: 'avenir' as Due,
    })),
  },
  {
    id: 'sarah',
    with: 'Sarah',
    side: 'lend',
    number: 'TL-0300',
    since: '5 décembre',
    amount: 300,
    status: 'rembourse',
    schedule: ['5 janvier', '5 février', '5 mars'].map((date) => ({ date, amount: 100, state: 'confirme' as Due })),
  },
  {
    id: 'alex',
    with: 'Alex',
    side: 'borrow',
    number: 'TL-0240',
    since: '12 février',
    amount: 240,
    status: 'retard',
    schedule: [
      { date: '12 mars', amount: 80, state: 'confirme' },
      { date: '12 avril', amount: 80, state: 'retard' },
      { date: '12 mai', amount: 80, state: 'avenir' },
    ],
  },
  {
    id: 'theo',
    with: 'Théo',
    side: 'borrow',
    number: 'TL-0150',
    since: '20 décembre',
    amount: 150,
    status: 'rembourse',
    schedule: ['20 janvier', '20 février', '20 mars'].map((date) => ({ date, amount: 50, state: 'confirme' as Due })),
  },
];

const DUE_LABEL: Record<Due, string> = {
  avenir: 'À venir',
  aconfirmer: 'À confirmer',
  confirme: 'Payée',
  retard: 'En retard',
};

const STATUS_LABEL: Record<LoanStatus, string> = {
  cours: 'Actif',
  retard: 'En retard',
  rembourse: 'Remboursé',
};

const euro = (n: number) => `${n.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €`;
const euroShort = (n: number) => `${n.toLocaleString('fr-FR')} €`;

/** The repayment of 12 June in the loan with Léonie: declared by her, then confirmed by Thomas. */
type Repayment = 'avenir' | 'declare' | 'confirme';

/** The violet header of an app screen: title, subtitle, the mascot and the wave (as in 3.2 and 11.1). */
function ScreenHeader({
  title,
  subtitle,
  mascot,
  onBack,
}: {
  title: string;
  subtitle?: string;
  mascot?: MascotName;
  onBack?: () => void;
}) {
  return (
    <header className={c.appHeader} data-compact={onBack ? true : undefined}>
      {onBack && (
        <button type="button" className={c.backBtn} onClick={onBack} aria-label="Retour au carnet">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      )}
      <div className={c.appHeaderText}>
        <h4 className={c.appTitle}>{title}</h4>
        {subtitle && <p className={c.appSubtitle}>{subtitle}</p>}
      </div>
      {mascot && (
        <img
          className={c.appMascot}
          src={MASCOTS[mascot].src}
          width={MASCOTS[mascot].width}
          height={MASCOTS[mascot].height}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
      <svg className={c.appWave} viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 22 C 110 4, 250 6, 400 30 L400 40 L0 40 Z" />
      </svg>
    </header>
  );
}

/**
 * "Aperçu": Thomas's loan book, drawn like the screens of the mobile app. Profile (11.1),
 * then the book (3.2) and the detail of a loan (3.3). In the loan with Léonie, the visitor
 * plays a repayment: declared, then confirmed. The counters and the setting are a mock-up.
 */
export default function CarnetBook() {
  const ref = useRef<HTMLDivElement>(null);
  useScene3D(ref, SCENE_FLAT);
  const [page, setPage] = useState<'profil' | 'historique' | string>('profil');
  const [repayment, setRepayment] = useState<Repayment>('avenir');
  const sheetRef = useRef<HTMLDivElement>(null);

  // a new page takes the focus, so a keyboard or screen reader follows the booklet
  const open = (next: string) => {
    setPage(next);
    requestAnimationFrame(() => sheetRef.current?.focus({ preventScroll: true }));
  };

  const loan = LOANS.find((l) => l.id === page);
  const tab = page === 'profil' ? 'profil' : 'historique';
  const pageLabel = page === 'profil' ? 'Mon profil' : loan ? `Prêt avec ${loan.with}` : 'Carnet de prêt';

  // the loan with Léonie follows the repayment played by the visitor
  const schedule = (l: Loan) =>
    l.id === 'leonie'
      ? l.schedule.map((s, i) =>
          i === 0 ? { ...s, state: (repayment === 'avenir' ? 'avenir' : repayment === 'declare' ? 'aconfirmer' : 'confirme') as Due } : s,
        )
      : l.schedule;
  const left = (l: Loan) => schedule(l).reduce((sum, s) => sum + (s.state === 'confirme' ? 0 : s.amount), 0);
  const nextDue = (l: Loan) => schedule(l).find((s) => s.state !== 'confirme');

  /** The summary card of a loan (3.2 / 3.3): who, status, what is left, progress, next instalment. */
  const loanCard = (l: Loan) => {
    const rest = left(l);
    const next = nextDue(l);
    return (
      <>
        <span className={c.cardTop}>
          <span className={c.initial} data-tone={l.side} aria-hidden="true">
            {l.with[0]}
          </span>
          <span className={c.who}>
            <b>{l.with}</b>
            <small>
              {l.side === 'lend' ? 'Prêté' : 'Emprunté'} le {l.since}
            </small>
          </span>
          <span className={c.pill} data-status={l.status}>
            {STATUS_LABEL[l.status]}
          </span>
        </span>
        <span className={c.amountLabel}>
          {rest === 0 ? 'Prêt soldé' : l.side === 'lend' ? 'Reste à recevoir' : 'Reste à rembourser'}
        </span>
        <span className={c.amount}>
          <strong>{euro(rest)}</strong> sur {euro(l.amount)}
        </span>
        <span className={c.progress} aria-hidden="true">
          <span style={{ width: `${((l.amount - rest) / l.amount) * 100}%` }} />
        </span>
        <span className={c.cardFoot}>
          <span>Prochaine échéance</span>
          <b>{next ? `${euroShort(next.amount)} · ${next.date}` : 'Aucune'}</b>
        </span>
      </>
    );
  };

  let header;
  let body;
  if (page === 'profil') {
    header = <ScreenHeader title="Mon profil" subtitle="Ton profil et tes prêts, en bref." mascot="heureuse" />;
    body = (
      <>
        <div className={c.col}>
          <div className={c.identity}>
            <span className={c.bigInitial} aria-hidden="true">
              T
            </span>
            <span className={c.who}>
              <b>Thomas</b>
              <small>Profil de démonstration</small>
            </span>
          </div>
          <div className={c.card}>
            <label className={c.fieldLabel} htmlFor="carnet-visibilite">
              Visibilité du profil
            </label>
            <span className={c.selectWrap}>
              <select id="carnet-visibilite" defaultValue="private">
                <option value="private">Moi uniquement</option>
                <option value="paired">Mes proches concernés</option>
              </select>
            </span>
            <p className={c.hint}>Réglage de démonstration. Rien n’est partagé.</p>
          </div>
          <button type="button" className={c.row} onClick={() => open('historique')}>
            Voir mon carnet de prêt
            <Chevron />
          </button>
        </div>
        <div className={c.col}>
          <p className={c.section}>Mes prêts, en bref</p>
          <div className={`${c.card} ${c.totalCard}`}>
            <strong>4</strong>
            <span>prêts au total</span>
          </div>
          <dl className={c.stats}>
            <div data-tone="lend">
              <dt>Comme prêteur</dt>
              <dd>2</dd>
            </div>
            <div data-tone="borrow">
              <dt>Comme emprunteur</dt>
              <dd>2</dd>
            </div>
            <div>
              <dt>Prêts en cours</dt>
              <dd>2</dd>
            </div>
            <div data-tone="late">
              <dt>Remboursement en retard</dt>
              <dd>1</dd>
            </div>
          </dl>
          <p className={c.hint}>Un prêt en retard peut aussi figurer parmi les prêts en cours.</p>
        </div>
      </>
    );
  } else if (!loan) {
    header = <ScreenHeader title="Carnet de prêt" subtitle="Tous tes prêts, en un seul endroit." mascot="guide" />;
    const group = (side: Loan['side']) => (
      <div className={c.col}>
        <p className={c.section}>{side === 'lend' ? 'J’ai prêté' : 'J’ai emprunté'}</p>
        <ul className={c.loans}>
          {LOANS.filter((l) => l.side === side).map((l) => (
            <li key={l.id}>
              <button
                type="button"
                className={`${c.card} ${c.loanCard}`}
                onClick={() => open(l.id)}
                aria-label={`Ouvrir le prêt avec ${l.with}`}
              >
                {loanCard(l)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
    body = (
      <>
        {group('lend')}
        {group('borrow')}
      </>
    );
  } else {
    header = <ScreenHeader title={`Prêt avec ${loan.with}`} subtitle={`Prêt n° ${loan.number}`} onBack={() => open('historique')} />;
    const rows = schedule(loan);
    body = (
      <>
        <div className={c.col}>
          <div className={`${c.card} ${c.loanCard}`}>{loanCard(loan)}</div>

          {loan.id === 'leonie' && (
            <div className={`${c.card} ${c.repayment}`} data-state={repayment}>
              <div className={c.repaymentTop}>
                <span className={c.who}>
                  <b>{euroShort(100)} · 12 juin</b>
                  <small>
                    {repayment === 'avenir'
                      ? 'Versement prévu'
                      : repayment === 'declare'
                        ? 'Déclaré par Léonie'
                        : 'Reçu par Thomas'}
                  </small>
                </span>
                {repayment === 'confirme' ? (
                  <span className={c.confirmedStamp}>✓ Confirmé</span>
                ) : (
                  <span className={c.pill} data-status={repayment === 'declare' ? 'aconfirmer' : 'avenir'}>
                    {repayment === 'avenir' ? 'À venir' : 'À confirmer'}
                  </span>
                )}
              </div>
              <button
                type="button"
                className={c.primary}
                onClick={() =>
                  setRepayment(repayment === 'avenir' ? 'declare' : repayment === 'declare' ? 'confirme' : 'avenir')
                }
              >
                {repayment === 'avenir'
                  ? 'Simuler la déclaration de Léonie'
                  : repayment === 'declare'
                    ? 'Simuler la confirmation de Thomas'
                    : 'Rejouer le remboursement'}
              </button>
              <p className={c.hint}>Simulation : aucun argent n’est envoyé.</p>
            </div>
          )}
        </div>
        <div className={c.col}>
          <p className={c.section}>Échéances</p>
          <ul className={c.dues}>
            {rows.map((r) => (
              <li key={r.date} data-state={r.state}>
                <span className={c.dueDot} aria-hidden="true" />
                <span className={c.who}>
                  <b>{r.date}</b>
                  <small>{euroShort(r.amount)}</small>
                </span>
                <span className={c.pill} data-status={r.state}>
                  {DUE_LABEL[r.state]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </>
    );
  }

  return (
    <div ref={ref} className={`${f.float} ${f.floatTop} ${c.bookWrap}`}>
      <section className={c.book} aria-labelledby="carnet-apercu-title">
        <div className={c.bookBar}>
          <p id="carnet-apercu-title" className={c.bookTitle}>
            Aperçu de l’application
          </p>
          <nav className={c.tabs} aria-label="Écrans de l’aperçu">
            {(['profil', 'historique'] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-current={tab === t ? 'page' : undefined}
                aria-controls="carnet-feuillet"
                onClick={() => open(t)}
              >
                {t === 'profil' ? 'Profil' : 'Carnet'}
              </button>
            ))}
          </nav>
        </div>
        <div className={c.screen}>
          {header}
          <div id="carnet-feuillet" ref={sheetRef} className={c.spread} tabIndex={-1} aria-label={pageLabel} key={page}>
            {body}
          </div>
        </div>
      </section>
      <Anchor name="coin" className={f.cornerTopRight} />
    </div>
  );
}

function Chevron() {
  return (
    <svg className={c.chevron} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
