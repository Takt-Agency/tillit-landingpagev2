import { useRef, useState } from 'react';
import c from './CarnetTiers.module.css';
import { Anchor, SCENE_FLAT, float3d as f } from '../components/Float3D/Float3D';
import { ThomasAvatar } from '../components/MoneyFlow/Avatars';
import { useScene3D } from '../components/ui/useScene3D';

/** Status of an instalment in the booklet. */
type Due = 'avenir' | 'aconfirmer' | 'confirme' | 'retard';

type Loan = {
  id: string;
  with: string;
  side: 'lend' | 'borrow';
  number: string;
  amount: number;
  status: string;
  schedule: { date: string; amount: number; state: Due }[];
};

// Four fictitious loans of Thomas: two as the lender, two as the borrower.
const LOANS: Loan[] = [
  {
    id: 'leonie',
    with: 'Léonie',
    side: 'lend',
    number: 'TL-0500',
    amount: 500,
    status: 'En cours',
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
    amount: 300,
    status: 'Remboursé',
    schedule: ['5 janvier', '5 février', '5 mars'].map((date) => ({ date, amount: 100, state: 'confirme' as Due })),
  },
  {
    id: 'alex',
    with: 'Alex',
    side: 'borrow',
    number: 'TL-0240',
    amount: 240,
    status: 'En retard',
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
    amount: 150,
    status: 'Remboursé',
    schedule: ['20 janvier', '20 février', '20 mars'].map((date) => ({ date, amount: 50, state: 'confirme' as Due })),
  },
];

const DUE_LABEL: Record<Due, string> = {
  avenir: 'À venir',
  aconfirmer: 'À confirmer',
  confirme: 'Confirmé',
  retard: 'En retard',
};

const euro = (n: number) => `${n.toLocaleString('fr-FR')} €`;

/** The repayment of 12 June in the loan with Léonie: declared by her, then confirmed by Thomas. */
type Repayment = 'avenir' | 'declare' | 'confirme';

/**
 * "Aperçu": the loan booklet of Thomas, as a small passport. Profile, then history and its
 * four fictitious loans. In the loan with Léonie, the visitor plays a repayment: declared,
 * then confirmed (the stamp). The counters and the visibility setting are a mock-up.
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
  const pageLabel = page === 'profil' ? 'Profil' : loan ? `Prêt avec ${loan.with}` : 'Historique';

  // the loan with Léonie follows the repayment played by the visitor
  const schedule = (l: Loan) =>
    l.id === 'leonie'
      ? l.schedule.map((s, i) =>
          i === 0 ? { ...s, state: (repayment === 'avenir' ? 'avenir' : repayment === 'declare' ? 'aconfirmer' : 'confirme') as Due } : s,
        )
      : l.schedule;
  const left = (l: Loan) => schedule(l).reduce((sum, s) => sum + (s.state === 'confirme' ? 0 : s.amount), 0);

  let sheet;
  if (page === 'profil') {
    sheet = (
      <>
        <div className={c.sheet}>
          <p className={c.kicker}>Mon profil</p>
          <div className={c.profile}>
            <ThomasAvatar className={c.profileAvatar} />
            <div>
              <h4>Thomas</h4>
              <p>Profil de démonstration</p>
            </div>
          </div>
          <p className={c.total}>
            <strong>4</strong> Prêts au total
          </p>
          <div className={c.privacy}>
            <label htmlFor="carnet-visibilite">Visibilité du profil</label>
            <select id="carnet-visibilite" defaultValue="private">
              <option value="private">Moi uniquement</option>
              <option value="paired">Mes proches concernés</option>
            </select>
            <p>Réglage de démonstration. Rien n’est partagé.</p>
          </div>
        </div>
        <div className={c.sheet}>
          <p className={c.kicker}>Mon activité</p>
          <h4>Mes prêts, en bref</h4>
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
            <div>
              <dt>Prêt avec un remboursement en retard</dt>
              <dd>1</dd>
            </div>
          </dl>
          <p className={c.bookHint}>Un prêt en retard peut aussi figurer parmi les prêts en cours.</p>
        </div>
      </>
    );
  } else if (!loan) {
    const group = (side: Loan['side']) => (
      <div className={c.group}>
        <p className={c.kicker}>{side === 'lend' ? 'J’ai prêté' : 'J’ai emprunté'}</p>
        <ul className={c.loans}>
          {LOANS.filter((l) => l.side === side).map((l) => (
            <li key={l.id}>
              <button type="button" className={c.loanBtn} data-tone={side} onClick={() => open(l.id)}>
                <span>
                  <b>Prêt avec {l.with}</b>
                  <small>
                    {l.status} · {euro(l.amount)}
                  </small>
                </span>
                <span className={c.openLabel}>Ouvrir</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
    sheet = (
      <>
        <div className={c.sheet}>
          <p className={c.kicker}>Historique</p>
          <h4>Mes prêts</h4>
          <p className={c.bookHint}>Choisis un prêt pour voir ses échéances et ses remboursements.</p>
          {group('lend')}
        </div>
        <div className={c.sheet}>
          {group('borrow')}
          <p className={c.bookHint}>Exemples fictifs.</p>
        </div>
      </>
    );
  } else {
    const rows = schedule(loan);
    sheet = (
      <>
      <div className={c.sheet}>
        <p className={c.kicker}>Prêt n° {loan.number}</p>
        <h4>Prêt avec {loan.with}</h4>
        <p className={c.loanMeta}>
          {euro(loan.amount)} · {loan.status}
        </p>
        <p className={c.left} data-tone={loan.side}>
          <strong>{euro(left(loan))}</strong> {loan.side === 'lend' ? 'À recevoir' : 'À rembourser'}
        </p>

        {loan.id === 'leonie' && (
          <>
            <div className={c.repayment} data-state={repayment}>
              <div>
                <strong>{euro(100)}</strong>
                <span>
                  {repayment === 'avenir' ? 'Versement prévu' : repayment === 'declare' ? 'Déclaré par Léonie' : 'Reçu par Thomas'}
                </span>
              </div>
              {repayment === 'confirme' ? (
                <span className={c.confirmedStamp}>✓ Confirmé</span>
              ) : (
                <span className={c.repaymentState}>{repayment === 'avenir' ? 'À venir' : 'À confirmer'}</span>
              )}
            </div>
            <button
              type="button"
              className={c.bookAction}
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
            <p className={c.bookHint}>Simulation : aucun argent n’est envoyé.</p>
          </>
        )}
      </div>
      <div className={c.sheet}>
        <p className={c.kicker}>Calendrier du prêt</p>
        <h4>Échéances</h4>
        <ul className={c.dues}>
          {rows.map((r) => (
            <li key={r.date} data-state={r.state}>
              <span>{r.date}</span>
              <b>{euro(r.amount)}</b>
              <em>{DUE_LABEL[r.state]}</em>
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
        <p id="carnet-apercu-title" className={c.bookTitle}>
          Aperçu
        </p>
        <nav className={c.tabs} aria-label="Pages du carnet">
          {(['profil', 'historique'] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-current={tab === t ? 'page' : undefined}
              aria-controls="carnet-feuillet"
              onClick={() => open(t)}
            >
              {t === 'profil' ? 'Profil' : 'Historique'}
            </button>
          ))}
        </nav>
        <div className={c.cover}>
          <div id="carnet-feuillet" ref={sheetRef} className={c.spread} tabIndex={-1} aria-label={pageLabel} key={page}>
            {sheet}
          </div>
        </div>
        <div className={c.bookNav}>
          {page === 'profil' ? (
            <>
              <span aria-live="polite">Profil</span>
              <button type="button" onClick={() => open('historique')}>
                Suivante
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => open(loan ? 'historique' : 'profil')}>
                {loan ? 'Retour à la liste' : 'Retour au profil'}
              </button>
              <span aria-live="polite">{pageLabel}</span>
            </>
          )}
        </div>
      </section>
      <Anchor name="coin" className={f.cornerTopRight} />
    </div>
  );
}
