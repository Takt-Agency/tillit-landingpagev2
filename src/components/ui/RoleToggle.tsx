import styles from './ui.module.css';

export type Mode = 'lend' | 'borrow';

const MODES: { id: Mode; label: string }[] = [
  { id: 'lend', label: 'Je prête' },
  { id: 'borrow', label: 'J’emprunte' },
];

/** The same switch as on the home page: the page is read from the lender's side or the borrower's. */
export default function RoleToggle({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <div className={styles.mode} data-mode={mode} role="group" aria-label="Ta situation">
      <span className={styles.modeThumb} aria-hidden="true" />
      {MODES.map((m) => (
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
