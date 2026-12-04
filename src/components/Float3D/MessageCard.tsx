import { useEffect, useRef, useState } from 'react';
import m from './messageCard.module.css';
import { Anchor, SCENE_FLAT, float3d as f, type ObjectName } from './Float3D';
import { useScene3D } from '../ui/useScene3D';

type Props = {
  /** small label above the message ("Ce que tu peux écrire", "Par exemple") */
  label: string;
  /** the message, without quotation marks: they are added around it, not copied */
  message: string;
  /** 3D object resting on the bottom left corner (none: a plain card) */
  object?: ObjectName;
  className?: string;
};

/** A message ready to send, as a chat bubble with a "copy" button and a 3D object on the corner. */
export default function MessageCard({ label, message, object, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  useScene3D(ref, SCENE_FLAT);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      // clipboard refused (old browser, no permission): the text can still be selected by hand
    }
  };

  return (
    <div ref={ref} className={`${f.float} ${object ? '' : f.floatBare} ${className}`}>
      <div className={m.note}>
        <p className={m.label}>{label}</p>
        <p className={m.msg}>«&nbsp;{message}&nbsp;»</p>
        <button type="button" className={`${m.copy} ${copied ? m.copied : ''}`} onClick={copy}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {copied ? (
              <path d="M5 12.5l4.5 4.5L19 7" />
            ) : (
              <>
                <rect x="9" y="9" width="11" height="11" rx="2.5" />
                <path d="M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5" />
              </>
            )}
          </svg>
          <span aria-live="polite">{copied ? 'Copié' : 'Copier'}</span>
        </button>
      </div>
      {object && <Anchor name={object} className={f.cornerLeft} />}
    </div>
  );
}
