import styles from './HeroVisual.module.css';
import mascotBody from '../../assets/mascotte-proposition.webp';

export type Mode = 'lend' | 'borrow';

type StampState = 'paid' | 'pending' | 'due';

type Screen = {
  name: string;
  loan: string;
  doneLabel: string;
  doneSub: string;
  declaredLabel: string;
  declaredBadge: string;
};

// One single loan (Thomas lends 500 € to Léonie, five instalments of 100 €),
// seen from each side: the toggle shows the borrower's phone or the lender's.
const SCREENS: Record<Mode, Screen> = {
  borrow: {
    name: 'Léonie',
    loan: 'Prêt de Thomas · 500 €',
    doneLabel: 'Déjà remboursé',
    doneSub: 'sur 500,00 € empruntés',
    declaredLabel: 'Tu as déclaré',
    declaredBadge: 'En attente de confirmation',
  },
  lend: {
    name: 'Thomas',
    loan: 'Prêt à Léonie · 500 €',
    doneLabel: 'Déjà reçu',
    doneSub: 'sur 500,00 € prêtés',
    declaredLabel: 'Léonie a déclaré',
    declaredBadge: 'À confirmer de ton côté',
  },
};

const STAMPS: StampState[] = ['paid', 'pending', 'due', 'due', 'due'];

const TABS = [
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

type Props = {
  /** Which side of the loan the phone shows */
  mode: Mode;
};

/**
 * Illustration of the hero: decorative, the text content carries the message.
 * Same composition as the waiting list page: everything is placed in a 680 × 690 box
 * so it scales as one piece. Animated by useHeroMotion (data-intro / data-hero hooks).
 */
export default function HeroVisual({ mode }: Props) {
  const s = SCREENS[mode];

  return (
    <div className={styles.visual} data-hero="visual" aria-hidden="true">
      <svg className={styles.orbit} viewBox="0 0 720 260" data-intro="orbit">
        <defs>
          <linearGradient id="orbit-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset=".25" stopColor="#e9ddff" stopOpacity=".9" />
            <stop offset=".55" stopColor="#ffffff" />
            <stop offset=".8" stopColor="#ffc2d6" stopOpacity=".95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <filter id="orbit-blur" x="-10%" y="-40%" width="120%" height="180%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <ellipse className={styles.orbitGlow} cx="360" cy="130" rx="345" ry="112" filter="url(#orbit-blur)" />
        <ellipse className={styles.orbitLine} cx="360" cy="130" rx="345" ry="112" />
        <ellipse className={styles.orbitShine} cx="360" cy="130" rx="345" ry="112" pathLength={1000} />
      </svg>

      <div className={styles.floorGlow} />

      {/* Phone in CSS 3D: the screen stays real HTML. pivot = entrance and idle float,
          spin = flip when the side changes, phone = base tilt and pointer parallax. */}
      <div className={styles.phonePivot} data-intro="phone">
        <div className={styles.phoneSpin} data-hero="spin">
          <div className={styles.phone} data-hero="phone">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <span key={i} className={styles.phoneLayer} style={{ ['--i' as string]: i }} />
            ))}
            <div className={styles.phoneFace}>
              <div className={styles.bezel}>
                <div className={styles.screen} data-side={mode}>
                  <span className={styles.wallpaper} />

                  <div className={styles.appTop}>
                    <div className={styles.statusbar}>
                      <span className={styles.clock}>9:41</span>
                      <span className={styles.island} />
                      <span className={styles.statusIcons}>
                        <svg viewBox="0 0 18 12">
                          <path d="M1 11h2V8H1zM5 11h2V6H5zM9 11h2V3.5H9zM13 11h2V1h-2z" />
                        </svg>
                        <svg viewBox="0 0 16 12">
                          <path d="M8 11.2l2.2-2.6a3.3 3.3 0 0 0-4.4 0zM3.6 6.4l1.4 1.5a4.3 4.3 0 0 1 6 0l1.4-1.5a6.3 6.3 0 0 0-8.8 0zM1 3.6l1.4 1.5a8.2 8.2 0 0 1 11.2 0L15 3.6a10.2 10.2 0 0 0-14 0z" />
                        </svg>
                        <span className={styles.battery}>
                          <span />
                        </span>
                      </span>
                    </div>

                    <div className={styles.swap} key={mode}>
                      <div className={styles.greeting}>
                        <p>
                          <span className={styles.hello}>Bonjour,</span>
                          <span className={styles.name}>{s.name}</span>
                        </p>
                        <span className={`${styles.avatar} ${mode === 'lend' ? styles.avatarLend : ''}`}>
                          {s.name[0]}
                        </span>
                      </div>

                      <div className={styles.progress}>
                        <p className={styles.progressTitle}>Progression du remboursement</p>
                        <p className={styles.progressLoan}>{s.loan}</p>
                        <ul className={styles.stamps}>
                          {STAMPS.map((state, i) => (
                            <li key={i} className={`${styles.stamp} ${styles[`stamp_${state}`]}`}>
                              {state === 'paid' && (
                                <svg viewBox="0 0 16 16">
                                  <path d="M3.5 8.5l3 3 6-7" />
                                </svg>
                              )}
                              100&nbsp;€
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className={styles.appBottom}>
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
              </div>
            </div>

            {/* Cards lifted out of the screen: they float above the phone (translateZ) */}
            <div className={`${styles.card} ${styles.cardDone}`} data-intro="card">
              <div className={styles.cardInner} key={mode}>
                <p className={styles.cardLabel}>{s.doneLabel}</p>
                <p className={styles.doneAmount}>100,00&nbsp;€</p>
                <p className={styles.doneSub}>{s.doneSub}</p>
              </div>
            </div>

            <div className={`${styles.card} ${styles.cardNext}`} data-intro="card">
              <div className={styles.cardInner} key={mode}>
                <p className={styles.cardLabel}>Prochaine échéance</p>
                <p className={styles.nextRow}>
                  <b>12 juillet</b>
                  <span>100&nbsp;€</span>
                </p>
              </div>
            </div>

            <div className={`${styles.card} ${styles.cardDeclared}`} data-intro="card">
              <div className={styles.cardInner} key={mode}>
                <p className={styles.cardLabel}>{s.declaredLabel}</p>
                <p className={styles.declaredAmount}>100&nbsp;€</p>
                <span className={`${styles.badge} ${mode === 'lend' ? styles.badgeLend : ''}`}>
                  {s.declaredBadge}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3D objects (Three.js) are anchored on these boxes; the SVGs are the fallback */}
      <div className={`${styles.floatAnchor} ${styles.anchorClock}`} data-anchor="clock" data-intro="float">
        <svg className={styles.floatFallback} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="#8b63e8" />
          <circle cx="50" cy="50" r="34" fill="#f5f1ff" />
          <path d="M50 30v21l13 8" stroke="#6139cf" strokeWidth="6" strokeLinecap="round" fill="none" />
        </svg>
      </div>
      <div className={`${styles.floatAnchor} ${styles.anchorCheck}`} data-anchor="check" data-intro="float">
        <svg className={styles.floatFallback} viewBox="0 0 100 100">
          <rect x="8" y="8" width="84" height="84" rx="22" fill="#fff" />
          <path
            d="M30 52l13 13 27-30"
            stroke="#22b864"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </div>
      <div className={`${styles.floatAnchor} ${styles.anchorBell}`} data-anchor="bell" data-intro="float">
        <svg className={styles.floatFallback} viewBox="0 0 100 100">
          <rect x="8" y="8" width="84" height="84" rx="22" fill="#fff" />
          <path
            d="M50 26c-11 0-18 8-18 19v11l-6 8h48l-6-8V45c0-11-7-19-18-19zM43 68a7 7 0 0 0 14 0"
            fill="#8b63e8"
          />
          <circle cx="78" cy="22" r="11" fill="#ef4444" />
        </svg>
      </div>

      <svg className={`${styles.spark} ${styles.sparkClock}`} viewBox="0 0 40 50" data-intro="spark">
        <path d="M8 18l6 7M22 4l-1 14M36 16l-8 6" />
      </svg>
      <svg className={`${styles.spark} ${styles.sparkMascot}`} viewBox="0 0 50 60" data-intro="spark">
        <path d="M40 6l-6 14M18 12l8 10M6 34l15-3" />
      </svg>

      {/* Mascot ("Proposition" pose: the card with the two arrows, one per side).
          Cut out from Mascotte/Proposition.png. The body can move, blink, breathe. */}
      <div className={styles.mascotStage}>
        <span className={styles.floorShadow} data-intro="seat" />
        <div className={styles.mascotRig} data-intro="mascot">
          <div className={styles.mascotBody} data-hero="body">
            <img className={styles.mascotImg} src={mascotBody} alt="" width={900} height={1022} />
            <span className={`${styles.eye} ${styles.eyeL}`}>
              <span className={styles.lid} data-hero="lid-l">
                <img src={mascotBody} alt="" />
              </span>
            </span>
            <span className={`${styles.eye} ${styles.eyeR}`}>
              <span className={styles.lid} data-hero="lid-r">
                <img src={mascotBody} alt="" />
              </span>
            </span>
          </div>
        </div>
      </div>

      <span className={styles.sticker} data-intro="sticker">
        Bientôt sur iOS et Android
      </span>
    </div>
  );
}
