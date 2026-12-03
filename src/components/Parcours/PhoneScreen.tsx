import { useState, type ReactNode } from 'react';
import styles from './Parcours.module.css';
import { MAX_AMOUNT, MAX_COUNT, money, plan, type Loan, type Plan, type Role } from './loan';

type Props = {
  /** 0 → 3: the four steps of a loan */
  step: number;
  role: Role;
  loan: Loan;
  onLoan: (patch: Partial<Loan>) => void;
};

const TABS: { label: string; icon: ReactNode; active?: boolean }[] = [
  { label: 'Accueil', icon: <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1v-8z" /> },
  {
    label: 'Mes prêts',
    icon: <path d="M6 4h12a1 1 0 0 1 1 1v15l-3-2-2 2-2-2-2 2-2-2-3 2V5a1 1 0 0 1 1-1zM9 9h6M9 13h6" />,
    active: true,
  },
  { label: 'Rappels', icon: <path d="M12 4a5 5 0 0 0-5 5v3.5L5.5 16h13L17 12.5V9a5 5 0 0 0-5-5zM10 19a2 2 0 0 0 4 0" /> },
  {
    label: 'Compte',
    icon: (
      <>
        <circle cx="12" cy="8.5" r="3.5" />
        <path d="M5 20c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5" />
      </>
    ),
  },
];

/** Step 1: the form. The visitor can really change the loan. */
function CreateForm({ role, loan, p, onLoan, onAction }: Props & { p: Plan; onAction: (msg: string) => void }) {
  const contactKey = role === 'lend' ? 'borrower' : 'lender';
  // what is typed, even while it is not a valid value yet
  const [draft, setDraft] = useState({
    name: loan[contactKey],
    amount: String(loan.amount),
    count: String(loan.count),
    date: loan.date,
  });

  const number = (key: 'amount' | 'count', max: number) => ({
    type: 'number' as const,
    inputMode: 'numeric' as const,
    min: 1,
    max,
    step: 1,
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const typed = e.target.valueAsNumber;
      if (!Number.isInteger(typed) || typed < 1) {
        setDraft((d) => ({ ...d, [key]: e.target.value }));
        return;
      }
      const value = Math.min(typed, max);
      setDraft((d) => ({ ...d, [key]: typed > max ? String(value) : e.target.value }));
      onLoan({ [key]: value });
    },
    // leaving the field puts the last valid value back
    onBlur: () => setDraft((d) => ({ ...d, [key]: String(loan[key]) })),
  });

  return (
    <>
      <div className={styles.fields}>
        <label className={styles.field}>
          Prénom du proche
          <input
            maxLength={28}
            placeholder={loan[contactKey]}
            value={draft.name}
            onChange={(e) => {
              setDraft((d) => ({ ...d, name: e.target.value }));
              if (e.target.value.trim()) onLoan({ [contactKey]: e.target.value.trim() });
            }}
            onBlur={() => setDraft((d) => ({ ...d, name: loan[contactKey] }))}
          />
        </label>
        <label className={`${styles.field} ${styles.fieldHalf}`}>
          {role === 'lend' ? 'Montant prêté (€)' : 'Montant demandé (€)'}
          <input {...number('amount', MAX_AMOUNT)} />
          <small>1 500 € maximum</small>
        </label>
        <label className={`${styles.field} ${styles.fieldHalf}`}>
          Nombre de mensualités
          <input {...number('count', MAX_COUNT)} />
          <small>48 max. · 4 ans</small>
        </label>
        <div className={styles.monthly}>
          <small>{role === 'lend' ? 'Tu reçois par mois' : 'Tu rembourses par mois'}</small>
          <output aria-live="polite">{p.monthly}</output>
        </div>
        <label className={styles.field}>
          Première échéance
          <input
            type="date"
            value={draft.date}
            onChange={(e) => {
              setDraft((d) => ({ ...d, date: e.target.value }));
              if (e.target.valueAsDate) onLoan({ date: e.target.value });
            }}
            onBlur={() => setDraft((d) => ({ ...d, date: loan.date }))}
          />
        </label>
      </div>
      <button
        type="button"
        className={styles.action}
        onClick={() => onAction(role === 'lend' ? 'Proposition préparée' : 'Demande préparée')}
      >
        {role === 'lend' ? 'Envoyer la proposition' : 'Envoyer la demande'}
      </button>
    </>
  );
}

/** The app, as each side sees it at each step. */
export default function PhoneScreen(props: Props) {
  const { step, role, loan } = props;
  const p = plan(loan);
  const lend = role === 'lend';
  const person = lend ? loan.lender : loan.borrower;
  const contact = lend ? loan.borrower : loan.lender;
  // answer of the demo buttons ("Simuler l'accord"…)
  const [status, setStatus] = useState('');

  const headings = [
    lend ? 'Créer un prêt' : 'Créer une demande de prêt',
    (lend ? 'Proposition envoyée à ' : 'Demande envoyée à ') + contact,
    'Progression du remboursement',
    'Prêt soldé',
  ];
  const phases = ['01 · Avant le virement', '02 · À valider'];

  // More than three instalments left: one segment for all of them
  const showEach = p.remaining.length <= 3;

  let body: ReactNode;
  if (step === 0) {
    body = <CreateForm {...props} p={p} onAction={setStatus} />;
  } else if (step === 1) {
    body = (
      <>
        <div className={`${styles.mock} ${styles.agreement}`}>
          <small>Montant proposé</small>
          <strong>{money(p.total)}</strong>
          <b>
            {loan.count} {loan.count === 1 ? 'remboursement' : 'remboursements'} · {p.monthly}
          </b>
          <span>Première échéance : {p.due(0)}</span>
        </div>
        <button
          type="button"
          className={styles.action}
          onClick={() =>
            setStatus('Accord simulé. Le prêteur peut maintenant envoyer l’argent directement.')
          }
        >
          Simuler l’accord
        </button>
        <div className={styles.choices}>
          <button type="button" onClick={() => setStatus('Ton proche propose une modification.')}>
            Simuler une modification
          </button>
          <button type="button" onClick={() => setStatus('Ton proche refuse. Aucun virement à faire.')}>
            Simuler un refus
          </button>
        </div>
      </>
    );
  } else if (step === 2) {
    body = (
      <>
        <div className={styles.mock}>
          <small>Déjà remboursé</small>
          <strong className={styles.paid}>{money(p.paid)}</strong>
          <span>
            sur {money(p.total)} {lend ? 'prêtés' : 'empruntés'}
          </span>
        </div>
        <div className={styles.mock}>
          <small>Prochaine échéance</small>
          <b>
            {p.due(p.done)} · {money(p.next)}
          </b>
        </div>
        <div className={styles.mock}>
          <small>{lend ? `${contact} a déclaré` : 'Tu as déclaré'}</small>
          <b>{money(p.next)}</b>
          {!lend && <span className={styles.pending}>En attente de confirmation</span>}
        </div>
        {lend && (
          <>
            <button type="button" className={styles.action} onClick={() => setStatus('Réception confirmée')}>
              Confirmer la réception
            </button>
            <button type="button" className={styles.missing} onClick={() => setStatus('Réception non confirmée')}>
              Je n’ai pas reçu le virement
            </button>
          </>
        )}
      </>
    );
  } else {
    const note = lend ? 'Échéances et historique disponibles' : 'Carnet de prêt mis à jour';
    body = (
      <>
        <div className={styles.mock}>
          <small>Total remboursé</small>
          <strong className={styles.paid}>{money(p.total)}</strong>
        </div>
        <div className={styles.mock}>
          <b>Dernier remboursement confirmé</b>
          <span>{note}</span>
        </div>
        <button type="button" className={styles.action} onClick={() => setStatus(note)}>
          {lend ? 'Voir le récapitulatif' : 'Voir le Carnet de prêt'}
        </button>
      </>
    );
  }

  return (
    <div className={styles.screen} data-side={role}>
      <div className={styles.screenTop}>
        <span className={styles.island} aria-hidden="true" />
        <div className={styles.identity}>
          Bonjour, {person}
          <span className={styles.avatar} aria-hidden="true">
            {person.trim()[0]?.toUpperCase()}
          </span>
        </div>
        {phases[step] && <span className={styles.phase}>{phases[step]}</span>}
        <h3 className={styles.screenTitle}>{headings[step]}</h3>
        {step === 2 && (
          <>
            <div className={styles.strip} aria-hidden="true">
              {p.paid > 0 && (
                <span className={`${styles.segment} ${styles.segmentPaid}`} style={{ flexGrow: p.paid }}>
                  ✓ {money(p.paid)}
                </span>
              )}
              {showEach ? (
                p.remaining.map((amount, i) => (
                  <span key={i} className={styles.segment} style={{ flexGrow: amount }}>
                    {money(amount)}
                  </span>
                ))
              ) : (
                <span className={styles.segment} style={{ flexGrow: p.total - p.paid }}>
                  {p.remaining.length} échéances
                </span>
              )}
            </div>
            <span className="sr-only">
              {money(p.paid)} remboursés sur {money(p.total)}. {p.remaining.length} échéance(s) à venir.
            </span>
          </>
        )}
      </div>

      <div className={styles.screenBody}>
        {body}
        <p className={styles.status} role="status">
          {status}
        </p>
      </div>

      <div className={styles.appBottom} aria-hidden="true">
        <ul className={styles.tabbar}>
          {TABS.map((tab) => (
            <li key={tab.label} className={`${styles.tab} ${tab.active ? styles.tabActive : ''}`}>
              <svg viewBox="0 0 24 24">{tab.icon}</svg>
              {tab.label}
            </li>
          ))}
        </ul>
        <span className={styles.homeBar} />
      </div>
    </div>
  );
}
