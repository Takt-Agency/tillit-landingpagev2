import { useRef } from 'react';
import f from './float3d.module.css';
import { useScene3D } from '../ui/useScene3D';
import { MASCOTS, type MascotName } from '../ui/mascots';

export type ObjectName = 'clock' | 'check' | 'bell' | 'heart' | 'coin' | 'bubble';

/** useScene3D options: with the halo (violet and dark backgrounds)… */
export const SCENE = { canvasClass: f.canvas, readyClass: f.ready };
/** …and without it: on light cards it is invisible and would be cut by the small canvas. */
export const SCENE_FLAT = { ...SCENE, glow: false };

// SVG versions of the 3D objects: shown without WebGL, with "save data", and until Three.js is loaded
const FALLBACKS: Record<ObjectName, JSX.Element> = {
  heart: (
    <>
      <path
        d="M50 88C22 68 8 52 8 34 8 21 18 12 30 12c8 0 15 4 20 11 5-7 12-11 20-11 12 0 22 9 22 22 0 18-14 34-42 54z"
        fill="#e8553e"
      />
      <path d="M28 26c-6 2-9 7-9 12" stroke="#fff" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
  coin: (
    <>
      <circle cx="50" cy="50" r="44" fill="#f2a93b" />
      <circle cx="50" cy="50" r="36" fill="#ffc24d" stroke="#ffd77a" strokeWidth="4" />
      <path
        d="M50 68C38 60 32 53 32 45c0-6 4-10 10-10 3 0 6 2 8 5 2-3 5-5 8-5 6 0 10 4 10 10 0 8-6 15-18 23z"
        fill="#ffd77a"
      />
    </>
  ),
  bubble: (
    <>
      <path d="M18 18h64a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12H40L22 88l4-14h-8A12 12 0 0 1 6 62V30a12 12 0 0 1 12-12z" fill="#fff" />
      <circle cx="32" cy="46" r="6" fill="#8b63e8" />
      <circle cx="50" cy="46" r="6" fill="#8b63e8" />
      <circle cx="68" cy="46" r="6" fill="#8b63e8" />
    </>
  ),
  check: (
    <>
      <rect x="8" y="8" width="84" height="84" rx="22" fill="#fff" />
      <path d="M30 52l13 13 27-30" stroke="#22b864" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  clock: (
    <>
      <circle cx="50" cy="50" r="44" fill="#8b63e8" />
      <circle cx="50" cy="50" r="34" fill="#f5f1ff" />
      <path d="M50 30v21l13 8" stroke="#6139cf" strokeWidth="6" strokeLinecap="round" fill="none" />
    </>
  ),
  bell: (
    <>
      <rect x="8" y="8" width="84" height="84" rx="22" fill="#fff" />
      <path d="M50 26c-11 0-18 8-18 19v11l-6 8h48l-6-8V45c0-11-7-19-18-19zM43 68a7 7 0 0 0 14 0" fill="#8b63e8" />
      <circle cx="78" cy="22" r="11" fill="#ef4444" />
    </>
  ),
};

/** The box a 3D object is anchored on (inside an element driven by useScene3D), with its SVG fallback. */
export function Anchor({ name, className }: { name: ObjectName; className: string }) {
  return (
    <div className={`${f.anchor} ${className}`} data-anchor={name} aria-hidden="true">
      <svg className={f.fallback} viewBox="0 0 100 100">
        {FALLBACKS[name]}
      </svg>
    </div>
  );
}

type HeroFloatProps = {
  /** which situation of the mascot (see ui/mascots) */
  mascot: MascotName;
  objects: [topLeft: ObjectName, topRight: ObjectName, bottomLeft: ObjectName];
};

/** Illustration of a page hero: the mascot in one of its situations, with three 3D objects around. */
export function HeroFloat({ mascot, objects }: HeroFloatProps) {
  const m = MASCOTS[mascot];
  const ref = useRef<HTMLDivElement>(null);
  useScene3D(ref, SCENE);
  return (
    <div ref={ref} className={`${f.stage} ${f.hero}`} aria-hidden="true">
      <span className={f.heroGlow} />
      <img className={f.heroMascot} src={m.src} alt="" width={m.width} height={m.height} decoding="async" />
      <Anchor name={objects[0]} className={f.heroTopLeft} />
      <Anchor name={objects[1]} className={f.heroTopRight} />
      <Anchor name={objects[2]} className={f.heroBottomLeft} />
    </div>
  );
}

export { f as float3d };
