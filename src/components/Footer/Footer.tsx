import { Link } from 'react-router-dom';
import styles from './Footer.module.css';
import logoWhite from '../../assets/logo-tillit-blanc.webp';

const COLUMNS = [
  {
    title: 'Produit',
    links: [
      { to: '/#parcours', label: 'Comment ça marche' },
      { to: '/#exemples', label: 'Exemples de prêts' },
      { to: '/#versement', label: 'Le versement' },
      { to: '/liste-attente', label: 'Liste d’attente' },
    ],
  },
  {
    title: 'Ressources',
    links: [
      { to: '/blog', label: 'Conseils' },
      { to: '/faq', label: 'FAQ' },
      { to: '/notre-histoire', label: 'Pourquoi TilliT ?' },
      { to: '/recours', label: 'Si ça coince' },
      { to: '/confiance', label: 'Carnet de prêt et Tiers de confiance' },
    ],
  },
  {
    title: 'Légal',
    links: [
      { to: '/mentions-legales', label: 'Mentions légales' },
      { to: '/confidentialite', label: 'Confidentialité' },
      { to: '/conditions', label: 'Conditions' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.arches} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Link to="/" aria-label="TilliT, retour à l’accueil">
              <img src={logoWhite} alt="" width={600} height={212} loading="lazy" decoding="async" />
            </Link>
            <p>Prêter, emprunter et suivre les remboursements entre proches, sans malaise.</p>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} className={styles.column} aria-label={column.title}>
              <h2>{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className={styles.disclaimer}>
          Les fonds circulent directement entre les deux proches. TilliT aide à organiser le prêt et à
          suivre les remboursements.
        </p>

        <div className={styles.bottom}>
          <p>© 2026 TilliT</p>
          <p>Simple entre nous.</p>
        </div>
      </div>
    </footer>
  );
}
