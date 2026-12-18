import type { ReactNode } from 'react';
import styles from './Parcours.module.css';
import { LeonieAvatar, ThomasAvatar } from '../MoneyFlow/Avatars';
import {
  AMOUNT,
  PLANS,
  START,
  confirmed,
  nextDue,
  otherOf,
  personOf,
  remaining,
  type Action,
  type Demo,
  type Role,
} from './demo';

type Props = {
  /** the loan as it is (or the preview of a step the visitor jumped to) */
  demo: Demo;
  /** 0 → 3: the step shown */
  step: number;
  /** whose phone */
  role: Role;
  /** false: a preview of the step, nothing can be done on it */
  interactive: boolean;
  dispatch: (action: Action) => void;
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

const euro = (n: number) => `${n.toLocaleString('fr-FR')} €`;

/** What the phone shows on a step the visitor jumped to (no action on the loan). */
export function preview(step: number, initiator: Demo['initiator']): Demo {
  const base = { ...START, initiator };
  return [
    base,
    { ...base, phase: 'countered' as const, plan: 'five' as const },
    { ...base, phase: 'agreed' as const, plan: 'five' as const },
    { ...base, phase: 'running' as const, plan: 'five' as const },
  ][step];
}

/** The app, as each side sees the loan. */
export default function PhoneScreen({ demo: d, step, role, interactive, dispatch }: Props) {
  const lend = role === 'lend';
  const me = personOf(role);
  const other = otherOf(me);
  const plan = PLANS[d.plan];
  const Avatar = lend ? ThomasAvatar : LeonieAvatar;

  // buttons: only on the step being played
  const act = (label: string, action: Action, kind: 'main' | 'second' = 'main') =>
    interactive ? (
      <button
        key={label}
        type="button"
        className={kind === 'main' ? styles.action : styles.secondAction}
        onClick={() => dispatch(action)}
      >
        {label}
      </button>
    ) : null;

  const amountCard = (
    <div className={styles.mock}>
      <strong>{euro(AMOUNT)}</strong>
      <small>Montant du prêt</small>
    </div>
  );
  const planCard = (label: string, text: string) => (
    <div className={styles.mock}>
      <small>{label}</small>
      <b>{text}</b>
    </div>
  );

  const phases = [
    '01 · Avant le virement',
    '02 · À valider',
    '03 · Versement',
    d.phase === 'done' ? '04 · Dernier remboursement' : '04 · Rappels automatiques',
  ];

  let title = `Prêt avec ${other}`;
  let status = '';
  let body: ReactNode;

  switch (d.phase) {
    case 'draft':
      if (me === d.initiator) {
        title = lend ? 'Créer un prêt' : 'Créer une demande de prêt';
        body = (
          <>
            <div className={styles.fields}>
              <label className={styles.field}>
                Prénom du proche
                <input readOnly value={other} />
              </label>
              <label className={`${styles.field} ${styles.fieldHalf}`}>
                Montant (€)
                <input readOnly value={AMOUNT} />
              </label>
              <label className={`${styles.field} ${styles.fieldHalf}`}>
                Nombre de mensualités
                <input readOnly value={1} />
              </label>
              <label className={styles.field}>
                Première échéance
                <input readOnly value="12/06" />
              </label>
            </div>
            {act(lend ? 'Envoyer la proposition' : 'Envoyer la demande', { type: 'send' })}
          </>
        );
      } else {
        status = 'Proposition reçue · Aperçu';
        body = (
          <>
            {amountCard}
            {planCard('Plan initial', PLANS.once.label)}
          </>
        );
      }
      break;

    case 'sent':
      status = me === d.initiator ? `Proposition envoyée · En attente de ${other}` : 'Proposition reçue';
      body = (
        <>
          {amountCard}
          {planCard('Plan initial', PLANS.once.label)}
          {me !== d.initiator && (
            <div className={styles.actions}>
              {act('Proposer 5 × 100 €', { type: 'counter' })}
              {act('Accepter le plan initial', { type: 'accept' }, 'second')}
              {act('Refuser', { type: 'refuse' }, 'second')}
            </div>
          )}
        </>
      );
      break;

    case 'countered':
      status = me === d.initiator ? 'Contre-proposition reçue' : `En attente de ${d.initiator}`;
      body = (
        <>
          {amountCard}
          {planCard('Plan initial', PLANS.once.label)}
          {planCard('Nouveau plan', PLANS.five.label)}
          {me === d.initiator && (
            <div className={styles.actions}>
              {act('Accepter le nouveau plan', { type: 'accept' })}
              {act('Refuser', { type: 'refuse' }, 'second')}
            </div>
          )}
        </>
      );
      break;

    case 'refused':
      status = 'Proposition refusée';
      body = (
        <>
          {amountCard}
          {planCard('Plan initial', PLANS.once.label)}
          <p className={styles.note}>Aucun prêt n’est validé. Aucun virement à faire.</p>
          {act('Revenir à la proposition', { type: 'back' })}
        </>
      );
      break;

    case 'agreed':
      status = 'Accord validé';
      body = (
        <>
          {amountCard}
          {planCard('Plan validé', plan.label)}
          {lend ? (
            act('Noter l’envoi fictif', { type: 'noteSending' })
          ) : (
            <p className={styles.note}>Thomas t’envoie l’argent directement, hors de l’app.</p>
          )}
        </>
      );
      break;

    case 'moneySent':
      status = lend ? 'Envoi noté · En attente de Léonie' : 'Envoi noté · À confirmer';
      body = (
        <>
          {amountCard}
          {planCard('Somme versée', euro(AMOUNT))}
          {!lend && act('Confirmer la réception', { type: 'confirmReceipt' })}
        </>
      );
      break;

    case 'running':
    case 'done': {
      const done = d.phase === 'done';
      status = done ? 'Prêt remboursé' : d.declared ? 'À confirmer' : d.refused ? 'Remboursement refusé' : 'Prêt en cours';
      const canPropose = !lend && d.plan === 'five' && d.paid === 1 && d.dateChange === 'none' && !d.declared;
      body = (
        <>
          <div className={styles.mock}>
            <strong className={done ? styles.paid : undefined}>{euro(remaining(d))}</strong>
            <small>{lend ? 'À recevoir' : 'À rembourser'}</small>
            <span className={styles.strip} aria-hidden="true">
              {Array.from({ length: plan.count }, (_, i) => (
                <span key={i} className={`${styles.segment} ${i < d.paid ? styles.segmentPaid : ''}`}>
                  {i < d.paid ? '✓ ' : ''}
                  {euro(plan.each)}
                </span>
              ))}
            </span>
          </div>
          {d.declared && (
            <div className={styles.mock}>
              <small>{lend ? 'Léonie a déclaré' : 'Tu as déclaré'}</small>
              <b>{euro(plan.each)}</b>
              <span className={styles.pending}>{lend ? 'À confirmer de ton côté' : 'En attente de Thomas'}</span>
            </div>
          )}
          {done ? (
            planCard('Montant confirmé', `${euro(AMOUNT)} sur ${euro(AMOUNT)}`)
          ) : (
            <div className={styles.mockRow}>
              <div className={styles.mock}>
                <small>Suivi</small>
                <b>{euro(confirmed(d))} confirmés</b>
              </div>
              <div className={styles.mock}>
                <small>Date prévue</small>
                <b>{nextDue(d)}</b>
              </div>
            </div>
          )}
          {d.dateChange === 'proposed' &&
            planCard('Changement de date', '25 juillet proposé · Le 12 juillet reste prévu')}

          {done ? (
            act('Rejouer le prêt', { type: 'replay' })
          ) : lend ? (
            <>
              {d.declared && (
                <div className={styles.actions}>
                  {act('Valider', { type: 'validate' })}
                  {act('Refuser', { type: 'refuseDeclaration' }, 'second')}
                </div>
              )}
              {d.dateChange === 'proposed' && (
                <div className={styles.actions}>
                  {act('Accepter le 25 juillet', { type: 'acceptDate' })}
                  {act('Garder le 12 juillet', { type: 'keepDate' }, 'second')}
                </div>
              )}
            </>
          ) : (
            !d.declared && (
              <div className={styles.actions}>
                {act(`Déclarer le remboursement de ${euro(plan.each)}`, { type: 'declare' })}
                {canPropose && act('Proposer le 25 juillet', { type: 'proposeDate' }, 'second')}
              </div>
            )
          )}
        </>
      );
      break;
    }
  }

  return (
    <div className={styles.screen} data-side={role}>
      <div className={styles.screenTop}>
        <span className={styles.island} aria-hidden="true" />
        <div className={styles.identity}>
          Bonjour, {me}
          <span className={styles.avatar} aria-hidden="true">
            <Avatar />
          </span>
        </div>
        <span className={styles.phase}>{phases[step]}</span>
        <h3 className={styles.screenTitle}>{title}</h3>
        {status && <p className={styles.screenStatus}>{status}</p>}
      </div>

      <div className={styles.screenBody}>{body}</div>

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
