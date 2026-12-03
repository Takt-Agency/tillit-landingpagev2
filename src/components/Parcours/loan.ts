// The example loan of the "Un prêt en 4 étapes" section, and its schedule.
// The visitor can change it in the phone (step 1): every screen and text follows.

export type Role = 'lend' | 'borrow';

export type Loan = {
  lender: string;
  borrower: string;
  /** euros */
  amount: number;
  /** number of monthly instalments */
  count: number;
  /** first instalment, yyyy-mm-dd */
  date: string;
};

export const DEFAULT_LOAN: Loan = {
  lender: 'Thomas',
  borrower: 'Léonie',
  amount: 500,
  count: 5,
  date: '2027-03-12',
};

export const MAX_AMOUNT = 1500;
export const MAX_COUNT = 48;

const euros = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Amount in cents → "100 €" */
export const money = (cents: number) => euros.format(cents / 100);

const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' });

export function plan(loan: Loan) {
  const total = loan.amount * 100;
  // Prefer the cleanest upward rounding that keeps the final payment close.
  const base =
    [100, 50, 10, 5, 1]
      .map((step) => Math.ceil(total / (loan.count * step)) * step)
      .find((value) => 4 * (total - value * (loan.count - 1)) >= 3 * value) ??
    Math.floor(total / loan.count);
  const last = total - base * (loan.count - 1);
  // the tracking screen shows the loan after three instalments (or all but the last one)
  const done = Math.min(3, loan.count - 1);
  const paid = done * base;
  const [y, m, d] = loan.date.split('-').map(Number);
  /** Date of the instalment `offset` months after the first one (end of month kept in range) */
  const due = (offset: number) =>
    dateFmt.format(
      new Date(
        Date.UTC(y, m - 1 + offset, Math.min(d, new Date(Date.UTC(y, m + offset, 0)).getUTCDate())),
      ),
    );
  const monthly = money(base) + (last !== base ? ` puis ${money(last)} le dernier mois` : '');
  const remaining = Array.from({ length: loan.count - done }, (_, i) =>
    i === loan.count - done - 1 ? last : base,
  );
  return { total, base, last, done, paid, due, monthly, remaining, next: remaining[0] };
}

export type Plan = ReturnType<typeof plan>;
