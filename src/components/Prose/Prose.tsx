import type { MouseEvent, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Prose.module.css';

type Props = { html?: string; children?: ReactNode; className?: string };

/** Long-form text (guides, legal pages). Links to our own pages stay inside the app. */
export default function Prose({ html, children, className }: Props) {
  const navigate = useNavigate();

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as HTMLElement).closest('a');
    const href = link?.getAttribute('href');
    if (!href || !href.startsWith('/')) return;
    e.preventDefault();
    navigate(href);
  };

  const cls = `${styles.prose} ${className ?? ''}`;
  return html !== undefined ? (
    <div className={cls} onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <div className={cls} onClick={onClick}>
      {children}
    </div>
  );
}
