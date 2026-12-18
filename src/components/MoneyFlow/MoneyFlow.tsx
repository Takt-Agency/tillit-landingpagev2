import { useRef, type ReactNode } from 'react';
import styles from './MoneyFlow.module.css';
import ui from '../ui/ui.module.css';
import { useSeen } from '../ui/useSeen';
import { LeonieAvatar, ThomasAvatar } from './Avatars';
import { useCoinLoop } from './useCoinLoop';

/* The loop, in the 600 × 360 frame of the diagram: over the top from Thomas to Léonie,
   then under the names from Léonie back to Thomas. Each label is a badge on its line: the euro
   goes through it (see useCoinLoop). */
const OUT_Y = 58;
const BACK_Y = 310;
const OUT = `M80 100V88Q80 ${OUT_Y} 110 ${OUT_Y}H490Q520 ${OUT_Y} 520 88V96`;
const BACK = `M520 270V280Q520 ${BACK_Y} 490 ${BACK_Y}H110Q80 ${BACK_Y} 80 280V274`;


type Props = {
  /** on its own page (/versements) the title is in the page hero: the column shows `children` instead */
  page?: boolean;
  /** only the diagram, inside another block (step 03 of the demo) */
  inline?: boolean;
  children?: ReactNode;
};

/** "Comment vous versez-vous l'argent ?" The money goes from one person to the other, never through tillit. */
export default function MoneyFlow({ page, inline, children }: Props) {
  const [ref, seen] = useSeen<HTMLElement>();
  const diagramRef = useRef<HTMLDivElement | null>(null);
  const outPath = useRef<SVGPathElement | null>(null);
  const backPath = useRef<SVGPathElement | null>(null);
  const outCoin = useRef<SVGGElement | null>(null);
  const backCoin = useRef<SVGGElement | null>(null);
  const outLabel = useRef<HTMLSpanElement | null>(null);
  const backLabel = useRef<HTMLSpanElement | null>(null);

  useCoinLoop(
    diagramRef,
    [
      { path: outPath, coin: outCoin, label: outLabel },
      { path: backPath, coin: backCoin, label: backLabel },
    ],
    seen,
  );

  const card = (
    <div className={`${ui.card} ${styles.card} ${ui.rise}`}>
      <div
        ref={diagramRef}
        className={styles.diagram}
        role="img"
        aria-label="Thomas, le prêteur, verse le prêt directement à Léonie, l’emprunteuse. Léonie rembourse directement Thomas. tillit organise le prêt et le suivi, sans recevoir l’argent."
      >
        <svg className={styles.loop} viewBox="0 0 600 360" aria-hidden="true">
          <defs>
            <marker id="flow-head-out" markerWidth="16" markerHeight="16" refX="11" refY="8" orient="auto" markerUnits="userSpaceOnUse">
              <path d="M3 2l9 6-9 6" className={styles.headOut} />
            </marker>
            <marker id="flow-head-back" markerWidth="16" markerHeight="16" refX="11" refY="8" orient="auto" markerUnits="userSpaceOnUse">
              <path d="M3 2l9 6-9 6" className={styles.headBack} />
            </marker>
            <path id="flow-out" ref={outPath} d={OUT} />
            <path id="flow-back" ref={backPath} d={BACK} />
          </defs>

          <use href="#flow-out" className={styles.lineOut} markerEnd="url(#flow-head-out)" />
          <use href="#flow-back" className={styles.lineBack} markerEnd="url(#flow-head-back)" />

          {/* one euro going round: out on the violet half, back on the coral half */}
          <g ref={outCoin} className={`${styles.coin} ${styles.coinOut}`}>
            <circle r="15" />
            <text y="1">€</text>
          </g>
          <g ref={backCoin} className={`${styles.coin} ${styles.coinBack}`}>
            <circle r="15" />
            <text y="1">€</text>
          </g>
        </svg>

        <span ref={outLabel} className={`${styles.label} ${styles.labelOut}`}>Versement du prêt</span>

        <div className={`${styles.person} ${styles.lender}`}>
          <ThomasAvatar className={styles.avatar} />
          <span className={styles.name}>Thomas</span>
          <span className={styles.role}>Prêteur</span>
        </div>

        <p className={styles.hub}>
          <strong>tillit</strong> organise le prêt et le suivi.
        </p>

        <div className={`${styles.person} ${styles.borrower}`}>
          <LeonieAvatar className={styles.avatar} />
          <span className={styles.name}>Léonie</span>
          <span className={styles.role}>Emprunteuse</span>
        </div>

        <span ref={backLabel} className={`${styles.label} ${styles.labelBack}`}>Remboursements</span>
      </div>
    </div>
  );

  if (inline)
    return (
      <div ref={ref as React.RefObject<HTMLDivElement>} className={styles.inline} data-seen={seen || undefined}>
        {card}
      </div>
    );

  return (
    <section
      className={styles.section}
      id="versement"
      ref={ref}
      aria-labelledby="flow-title"
      data-seen={seen || undefined}
    >
      <div className={`${ui.inner} ${styles.grid}`}>
        {page ? (
          <div className={`${styles.copy} ${styles.pageCopy} ${ui.rise}`}>{children}</div>
        ) : (
        <div className={`${styles.copy} ${ui.rise}`}>
          <p className={ui.eyebrow}>Le versement</p>
          <h2 id="flow-title" className={ui.title}>
            Comment vous versez-vous <span className={ui.accent}>l’argent ?</span>
          </h2>
          <p className={ui.lead}>
            Vous vous versez l’argent directement, par virement ou en espèces.{' '}
            <strong>L’argent ne passe jamais par tillit.</strong>
          </p>
        </div>
        )}

        {card}
      </div>
    </section>
  );
}
