// The "Un prêt en 4 étapes" demo: Léonie needs 500 € for her car, Thomas can help.
// One shared state for both phones; each action belongs to one person, and the other phone
// shows the result (waiting, to confirm…). Nothing leaves the page: no real loan, no real money.

export type Role = 'lend' | 'borrow';
export type Person = 'Thomas' | 'Léonie';

/** 'once': 500 € on 12 June (the first proposal); 'five': 5 × 100 € from 12 June (the counter-proposal) */
export type PlanId = 'once' | 'five';

export type Phase =
  | 'draft' // 01: the one who starts fills the form
  | 'sent' // 02: proposal sent, the other one answers
  | 'countered' // 02: the other one proposed 5 × 100 €
  | 'refused' // 02: a proposal was refused, the loan is not validated
  | 'agreed' // 03: plan validated, Thomas still has to send the money
  | 'moneySent' // 03: Thomas noted the sending, Léonie confirms the receipt
  | 'running' // 04: the repayments
  | 'done'; // 04: last repayment confirmed

export type Demo = {
  initiator: Person;
  phase: Phase;
  plan: PlanId;
  /** confirmed repayments */
  paid: number;
  /** a repayment declared by Léonie, waiting for Thomas */
  declared: boolean;
  /** the last declaration was refused by Thomas */
  refused: boolean;
  /** change of the 12 July instalment to 25 July */
  dateChange: 'none' | 'proposed' | 'accepted' | 'kept';
};

export const START: Demo = {
  initiator: 'Thomas',
  phase: 'draft',
  plan: 'once',
  paid: 0,
  declared: false,
  refused: false,
  dateChange: 'none',
};

export const AMOUNT = 500;
export const LENDER: Person = 'Thomas';
export const BORROWER: Person = 'Léonie';

export const personOf = (role: Role): Person => (role === 'lend' ? LENDER : BORROWER);
export const otherOf = (p: Person): Person => (p === LENDER ? BORROWER : LENDER);

/** The step (0 → 3) a phase belongs to. */
export const stepOf = (phase: Phase): number =>
  ({ draft: 0, sent: 1, countered: 1, refused: 1, agreed: 2, moneySent: 2, running: 3, done: 3 })[phase];

export const PLANS: Record<PlanId, { label: string; count: number; each: number }> = {
  once: { label: '500 € en une fois le 12 juin', count: 1, each: 500 },
  five: { label: '5 × 100 €, à partir du 12 juin', count: 5, each: 100 },
};

const MONTHS = ['12 juin', '12 juillet', '12 août', '12 septembre', '12 octobre'];

/** Date of the next instalment (the July one can move to the 25th). */
export function nextDue(d: Demo): string {
  if (d.plan === 'once') return MONTHS[0];
  if (d.paid === 1 && d.dateChange === 'accepted') return '25 juillet';
  return MONTHS[Math.min(d.paid, MONTHS.length - 1)];
}

export const remaining = (d: Demo) => AMOUNT - d.paid * PLANS[d.plan].each;
export const confirmed = (d: Demo) => d.paid * PLANS[d.plan].each;

export type Action =
  | { type: 'pickInitiator'; initiator: Person }
  | { type: 'send' }
  | { type: 'counter' }
  | { type: 'accept' }
  | { type: 'refuse' }
  | { type: 'back' }
  | { type: 'noteSending' }
  | { type: 'confirmReceipt' }
  | { type: 'declare' }
  | { type: 'validate' }
  | { type: 'refuseDeclaration' }
  | { type: 'proposeDate' }
  | { type: 'acceptDate' }
  | { type: 'keepDate' }
  | { type: 'skipMonths' }
  | { type: 'replay' };

export function reduce(d: Demo, a: Action): Demo {
  switch (a.type) {
    case 'pickInitiator':
      return { ...START, initiator: a.initiator };
    case 'send':
      return { ...d, phase: 'sent', plan: 'once' };
    case 'counter':
      return { ...d, phase: 'countered', plan: 'five' };
    case 'accept':
      // the plan on the table: the first one, or the counter-proposal
      return { ...d, phase: 'agreed' };
    case 'refuse':
      return { ...d, phase: 'refused' };
    case 'back':
      return { ...START, initiator: d.initiator };
    case 'noteSending':
      return { ...d, phase: 'moneySent' };
    case 'confirmReceipt':
      return { ...d, phase: 'running' };
    case 'declare':
      return { ...d, declared: true, refused: false };
    case 'validate': {
      const paid = d.paid + 1;
      return { ...d, paid, declared: false, refused: false, phase: paid >= PLANS[d.plan].count ? 'done' : 'running' };
    }
    case 'refuseDeclaration':
      // the remaining amount does not change
      return { ...d, declared: false, refused: true };
    case 'proposeDate':
      return { ...d, dateChange: 'proposed' };
    case 'acceptDate':
      return { ...d, dateChange: 'accepted' };
    case 'keepDate':
      return { ...d, dateChange: 'kept' };
    case 'skipMonths':
      // "quelques mois plus tard": everything confirmed but the last instalment
      return { ...d, paid: PLANS[d.plan].count - 1, declared: false, refused: false, dateChange: 'none' };
    case 'replay':
      return { ...START, initiator: d.initiator };
  }
}

/** "Quelques mois plus tard" is offered once the first instalment of the five is confirmed. */
export const canSkip = (d: Demo) =>
  d.phase === 'running' && d.plan === 'five' && d.paid >= 1 && d.paid < 4 && !d.declared && d.dateChange !== 'proposed';
