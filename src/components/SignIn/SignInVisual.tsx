import type { CSSProperties } from 'react';
import s from './SignIn.module.css';
import bench from '../../assets/mascotte-banc.webp';
import mascotBody from '../../assets/mascotte-corps.webp';

const c = (names: string) => names.split(' ').map((n) => s[n]).join(' ');

/**
 * Illustration of the waiting list: the locked phone and its awkward reminders, the mascot on
 * its bench, the floating objects. Decorative. Markup ported from Tillit-waitinglist/index.html;
 * animated by useSignInMotion, which also fills the notification feed.
 */
export default function SignInVisual() {
  return (
    <div className={c('visual')} data-signin="visual" aria-hidden="true">
        <svg className={c('orbit')} viewBox="0 0 720 260" data-intro="orbit">
          <defs>
            <linearGradient id="signin-orbit-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset=".25" stopColor="#e9ddff" stopOpacity=".9" />
              <stop offset=".55" stopColor="#ffffff" />
              <stop offset=".8" stopColor="#ffc2d6" stopOpacity=".95" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <filter id="signin-orbit-blur" x="-10%" y="-40%" width="120%" height="180%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <ellipse className={c('orbit-glow')} cx="360" cy="130" rx="345" ry="112" filter="url(#signin-orbit-blur)" />
          <ellipse className={c('orbit-line')} cx="360" cy="130" rx="345" ry="112" />
          <ellipse className={c('orbit-shine')} cx="360" cy="130" rx="345" ry="112" pathLength={1000} />
        </svg>

        <div className={c('floor-glow')}></div>

        <div className={c('phone-pivot')} data-intro="phone">
          <div className={c('phone')}>
            <span className={c('phone-layer')} style={{ '--i': 1 } as CSSProperties}></span>
            <span className={c('phone-layer')} style={{ '--i': 2 } as CSSProperties}></span>
            <span className={c('phone-layer')} style={{ '--i': 3 } as CSSProperties}></span>
            <span className={c('phone-layer')} style={{ '--i': 4 } as CSSProperties}></span>
            <span className={c('phone-layer')} style={{ '--i': 5 } as CSSProperties}></span>
            <span className={c('phone-layer')} style={{ '--i': 6 } as CSSProperties}></span>
            <div className={c('phone-face')}>
              <div className={c('bezel')}>
                <div className={c('screen')}>
                  <span className={c('wallpaper')}></span>
                  <div className={c('statusbar')}>
                    <span className={c('carrier')}>TilliT</span>
                    <span className={c('island')}></span>
                    <span className={c('status-icons')}>
                      <svg viewBox="0 0 18 12"><path d="M1 11h2V8H1zM5 11h2V6H5zM9 11h2V3.5H9zM13 11h2V1h-2z" /></svg>
                      <svg viewBox="0 0 16 12"><path d="M8 11.2l2.2-2.6a3.3 3.3 0 0 0-4.4 0zM3.6 6.4l1.4 1.5a4.3 4.3 0 0 1 6 0l1.4-1.5a6.3 6.3 0 0 0-8.8 0zM1 3.6l1.4 1.5a8.2 8.2 0 0 1 11.2 0L15 3.6a10.2 10.2 0 0 0-14 0z" /></svg>
                      <span className={c('battery')}><span></span></span>
                    </span>
                  </div>
                  <div className={c('lock')}>
                    <svg className={c('lock-icon')} viewBox="0 0 16 20">
                      <path d="M4 8V5.5a4 4 0 0 1 8 0V8" />
                      <rect x="1.5" y="8" width="13" height="10.5" rx="3" />
                    </svg>
                    <p className={c('lock-date')}>Mardi 12 mars</p>
                    <p className={c('lock-time')}>9:41</p>
                  </div>

                  <div className={c('feed')}>
                    <p className={c('feed-head')}><span>Notifications</span><span className={c('feed-count')} data-feed="count">3</span></p>
                    <ul className={c('bubbles')} data-feed="list"></ul>
                    <div className={c('stack')} aria-hidden="true"><span></span><span></span></div>
                  </div>

                  <div className={c('lock-actions')}>
                    <span className={c('lock-btn')}>
                      <svg viewBox="0 0 24 24"><path d="M8 2h8l-1.5 6v12a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2V8z" /><path d="M12 12v3" /></svg>
                    </span>
                    <span className={c('lock-btn')}>
                      <svg viewBox="0 0 24 24"><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13" r="3.4" /></svg>
                    </span>
                  </div>
                  <span className={c('home-bar')}></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3D objects (Three.js) are anchored on these boxes; the SVGs are the fallback */}
        <div className={c('float-anchor anchor-clock')} data-anchor="clock" data-intro="float">
          <svg className={c('float-fallback')} viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" fill="#8b63e8" />
            <circle cx="50" cy="50" r="34" fill="#f5f1ff" />
            <path d="M50 30v21l13 8" stroke="#6139cf" strokeWidth="6" strokeLinecap="round" fill="none" />
          </svg>
        </div>
        <div className={c('float-anchor anchor-check')} data-anchor="check" data-intro="float">
          <svg className={c('float-fallback')} viewBox="0 0 100 100">
            <rect x="8" y="8" width="84" height="84" rx="22" fill="#fff" />
            <path d="M30 52l13 13 27-30" stroke="#22b864" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        </div>
        <div className={c('float-anchor anchor-bell')} data-anchor="bell" data-intro="float">
          <svg className={c('float-fallback')} viewBox="0 0 100 100">
            <rect x="8" y="8" width="84" height="84" rx="22" fill="#fff" />
            <path d="M50 26c-11 0-18 8-18 19v11l-6 8h48l-6-8V45c0-11-7-19-18-19zM43 68a7 7 0 0 0 14 0" fill="#8b63e8" />
            <circle cx="78" cy="22" r="11" fill="#ef4444" />
          </svg>
        </div>

        <svg className={c('spark spark-clock')} viewBox="0 0 40 50" data-intro="spark">
          <path d="M8 18l6 7M22 4l-1 14M36 16l-8 6" />
        </svg>
        <svg className={c('spark spark-mascot')} viewBox="0 0 50 60" data-intro="spark">
          <path d="M40 6l-6 14M18 12l8 10M6 34l15-3" />
        </svg>

        <div className={c('mascot-stage')}>
          <img className={c('bench')} src={bench} alt="" width="720" height="686" data-intro="bench" />
          <span className={c('seat-shadow')} data-intro="seat"></span>
          <div className={c('mascot-rig')} data-intro="mascot">
            <div className={c('mascot-body')}>
              <img className={c('mascot-img')} src={mascotBody} alt="" width="720" height="686" />
              <span className={c('eye eye-l')}><span className={c('lid')}><img src={mascotBody} alt="" /></span></span>
              <span className={c('eye eye-r')}><span className={c('lid')}><img src={mascotBody} alt="" /></span></span>
            </div>
          </div>
        </div>

        <span className={c('sticker')} data-intro="sticker">Bientôt fini, les relances gênantes</span>
      </div>
  );
}
