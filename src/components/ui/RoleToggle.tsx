import type { CSSProperties } from 'react';
import styles from './ui.module.css';

export type Mode = 'lend' | 'borrow';
/** A filter can also show everything (FAQ). */
export type FilterMode = Mode | 'all';

const ROLES: { id: Mode; label: string }[] = [
  { id: 'lend', label: 'Je prête' },
  { id: 'borrow', label: 'J’emprunte' },
];
const ALL = { id: 'all' as const, label: 'Toutes' };

type Props<M extends FilterMode> = {
  mode: M;
  onChange: (m: M) => void;
  /** adds a first "Toutes" position (FAQ filter) */
  withAll?: boolean;
  label?: string;
};

/** The same switch as on the home page: the page is read from the lender's side or the borrower's. */
export default function RoleToggle<M extends FilterMode>({ mode, onChange, withAll, label }: Props<M>) {
  const modes = (withAll ? [ALL, ...ROLES] : ROLES) as { id: M; label: string }[];
  const index = Math.max(0, modes.findIndex((m) => m.id === mode));
  return (
    <div
      className={styles.mode}
      data-mode={mode}
      role="group"
      aria-label={label ?? 'Ta situation'}
      style={{ '--n': modes.length, '--i': index } as CSSProperties}
    >
      <span className={styles.modeThumb} aria-hidden="true" />
      {modes.map((m) => (
        <button
          key={m.id}
          type="button"
          className={styles.modeBtn}
          aria-pressed={mode === m.id}
          onClick={() => onChange(m.id)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
