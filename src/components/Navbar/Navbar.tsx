import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import styles from './Navbar.module.css';
import logoViolet from '../../assets/logo-tillit-violet.webp';
import logoWhite from '../../assets/logo-tillit-blanc.webp';

type IconName = 'carnet' | 'alert' | 'bulb' | 'chat' | 'chevron' | 'bell';

const ICONS: Record<IconName, ReactNode> = {
  carnet: (
    <>
      <rect x="5.5" y="3" width="13.5" height="18" rx="2.5" />
      <path d="M9.5 3v18M3.5 8h3M3.5 12h3M3.5 16h3" />
    </>
  ),
  alert: <path d="M12 4.5 3.5 19h17L12 4.5zM12 10v4M12 16.9v.1" />,
  bulb: (
    <path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2.2h5c.1-1 .5-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
  ),
  chat: (
    <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V16A2.5 2.5 0 0 1 4 13.5v-7z" />
  ),
  chevron: <path d="M6 9l6 6 6-6" />,
  bell: <path d="M12 4a5 5 0 0 0-5 5v3.5L5.5 16h13L17 12.5V9a5 5 0 0 0-5-5zM10 19a2 2 0 0 0 4 0" />,
};

function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={`${styles.icon} ${className ?? ''}`} viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

type Resource = { to: string; label: string; hint: string; icon: IconName };

const RESOURCES: Resource[] = [
  {
    to: '/confiance',
    label: 'Carnet & Tiers de confiance',
    hint: 'Garder une trace, à deux ou à trois',
    icon: 'carnet',
  },
  { to: '/recours', label: 'Si ça coince', hint: 'Quoi faire quand ça se complique', icon: 'alert' },
  { to: '/#exemples', label: 'Cas d’usage', hint: 'Dépanner, aider, financer un projet', icon: 'bulb' },
  { to: '/blog', label: 'Tous les conseils', hint: 'Prêter et emprunter sereinement', icon: 'chat' },
];

const LINKS_BEFORE = [
  { to: '/notre-histoire', label: 'Pourquoi TilliT ?' },
  { to: '/#parcours', label: 'Comment ça marche' },
];
const LINKS_AFTER = [{ to: '/faq', label: 'FAQ' }];

const CTA = { to: '/signin', label: 'Être prévenu du lancement', short: 'Être prévenu' };

const DESKTOP_HOVER_QUERY = '(hover: hover) and (min-width: 1024px)';
const MOBILE_QUERY = '(max-width: 1023px)';

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement | null>(null);
  const resourcesRef = useRef<HTMLLIElement | null>(null);
  const location = useLocation();
  const canHover = useMediaQuery(DESKTOP_HOVER_QUERY);
  const isMobile = useMediaQuery(MOBILE_QUERY);

  const closeMenu = () => {
    setOpen(false);
    setResourcesOpen(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Navigating closes everything.
  useEffect(() => {
    setOpen(false);
    setResourcesOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!isMobile) setOpen(false);
  }, [isMobile]);

  useEffect(() => {
    if (!open && !resourcesOpen) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (open) {
        setOpen(false);
        setResourcesOpen(false);
        burgerRef.current?.focus();
      } else {
        setResourcesOpen(false);
      }
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [open, resourcesOpen]);

  // Desktop: a click or a focus outside the "Ressources" menu closes it.
  useEffect(() => {
    if (!resourcesOpen || isMobile) return;
    const onOutside = (e: Event) => {
      if (!resourcesRef.current?.contains(e.target as Node)) setResourcesOpen(false);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
    };
  }, [resourcesOpen, isMobile]);

  // The page behind the mobile menu does not scroll.
  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);

  // Skip link: move keyboard focus to the page content, past the navigation.
  const skipToContent = (e: MouseEvent) => {
    const main = document.querySelector<HTMLElement>('main');
    if (!main) return;
    e.preventDefault();
    main.setAttribute('tabindex', '-1');
    main.focus();
  };

  const hoverHandlers = canHover
    ? {
        onMouseEnter: () => setResourcesOpen(true),
        onMouseLeave: () => setResourcesOpen(false),
      }
    : {};

  const solid = scrolled || open;
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `${styles.link} ${isActive ? styles.linkActive : ''}`;

  return (
    <>
      <a href="#contenu" className={styles.skip} onClick={skipToContent}>
        Aller au contenu
      </a>
      <div className={styles.wrapper}>
        <div
          className={`${styles.backdrop} ${open ? styles.backdropVisible : ''}`}
          onClick={closeMenu}
          aria-hidden="true"
        />
        <header className={`${styles.header} ${solid ? styles.solid : ''}`}>
          <Link to="/" className={styles.brand} aria-label="TilliT, retour à l’accueil">
            <img
              src={logoWhite}
              alt=""
              className={`${styles.logo} ${styles.logoLight}`}
              width={600}
              height={212}
              decoding="async"
            />
            <img
              src={logoViolet}
              alt=""
              className={`${styles.logo} ${styles.logoDark}`}
              width={600}
              height={212}
              decoding="async"
            />
          </Link>

          <nav
            id="main-nav"
            className={`${styles.nav} ${open ? styles.navOpen : ''}`}
            aria-label="Navigation principale"
          >
            <ul className={styles.list}>
              {LINKS_BEFORE.map((link) => (
                <li key={link.to}>
                  {link.to.includes('#') ? (
                    // an anchor of the home page is never "the current page"
                    <Link to={link.to} className={styles.link} onClick={closeMenu}>
                      {link.label}
                    </Link>
                  ) : (
                    <NavLink to={link.to} className={linkClass} onClick={closeMenu}>
                      {link.label}
                    </NavLink>
                  )}
                </li>
              ))}

              <li className={styles.resources} ref={resourcesRef} {...hoverHandlers}>
                <button
                  type="button"
                  className={`${styles.link} ${styles.linkButton} ${
                    resourcesOpen ? styles.linkExpanded : ''
                  }`}
                  aria-expanded={resourcesOpen}
                  aria-controls="resources-menu"
                  // With a mouse the menu is already open on hover: a click must not close it.
                  onClick={(e) =>
                    canHover && e.detail > 0 ? setResourcesOpen(true) : setResourcesOpen((v) => !v)
                  }
                >
                  Ressources
                  <Icon
                    name="chevron"
                    className={`${styles.chevron} ${resourcesOpen ? styles.chevronOpen : ''}`}
                  />
                </button>

                <div
                  id="resources-menu"
                  className={`${styles.dropdown} ${resourcesOpen ? styles.dropdownOpen : ''}`}
                >
                  <ul className={styles.dropdownList}>
                    {RESOURCES.map((item) => (
                      <li key={item.to}>
                        <Link to={item.to} className={styles.dropdownItem} onClick={closeMenu}>
                          <span className={styles.dropdownIcon}>
                            <Icon name={item.icon} />
                          </span>
                          <span className={styles.dropdownText}>
                            <span className={styles.dropdownLabel}>{item.label}</span>
                            <span className={styles.dropdownHint}>{item.hint}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>

              {LINKS_AFTER.map((link) => (
                <li key={link.to}>
                  <NavLink to={link.to} className={linkClass} onClick={closeMenu}>
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className={styles.menuFooter}>
              <Link className={styles.menuCta} to={CTA.to} onClick={closeMenu}>
                <Icon name="bell" />
                {CTA.label}
              </Link>
              <p className={styles.menuNote}>TilliT arrive bientôt sur iOS et Android.</p>
            </div>
          </nav>

          <div className={styles.actions}>
            <Link
              className={`${styles.cta} ${open ? styles.ctaHidden : ''}`}
              to={CTA.to}
              aria-label={CTA.label}
            >
              <Icon name="bell" className={styles.ctaIcon} />
              <span className={styles.ctaFull}>{CTA.label}</span>
              <span className={styles.ctaShort}>{CTA.short}</span>
            </Link>
            <button
              ref={burgerRef}
              type="button"
              className={`${styles.burger} ${open ? styles.burgerOpen : ''}`}
              aria-expanded={open}
              aria-controls="main-nav"
              aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
              onClick={() => (open ? closeMenu() : setOpen(true))}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </header>
      </div>
    </>
  );
}
