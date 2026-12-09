import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import s from './SignIn.module.css';
import SignInVisual from './SignInVisual';
import { useSignInMotion } from './useSignInMotion';
import { joinWaitlist } from '../../lib/waitlist';
import { MASCOTS } from '../ui/mascots';

const c = (names: string) => names.split(' ').map((n) => s[n]).join(' ');

type Field = 'prenom' | 'email' | 'consent';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ERRORS: Record<Field | 'network', string> = {
  prenom: 'Indique ton prénom.',
  email: 'Cette adresse e-mail ne semble pas valide.',
  consent: 'Coche la case pour qu’on puisse te prévenir.',
  network: 'Oups, l’inscription n’est pas passée. Réessaie dans un instant.',
};

/**
 * The waiting list, as on the "Bientôt" page it comes from (Tillit-waitinglist): first name,
 * e-mail and consent on the left, the phone and the mascot on the right.
 */
export default function SignIn() {
  const rootRef = useRef<HTMLDivElement>(null);
  const motion = useSignInMotion(rootRef, s);
  const [invalid, setInvalid] = useState<Field | null>(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  /** first name of the person who just signed up: shows the confirmation in place of the form */
  const [done, setDone] = useState<string | null>(null);

  // The error goes away as soon as the faulty field is fixed.
  const clear = (field: Field) => {
    if (invalid !== field) return;
    setInvalid(null);
    setError('');
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const prenom = String(data.get('prenom') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();

    const fail = (field: Field) => {
      setInvalid(field);
      setError(ERRORS[field]);
      (form.elements.namedItem(field) as HTMLElement | null)?.focus();
    };
    if (!prenom) return fail('prenom');
    if (!EMAIL_RE.test(email)) return fail('email');
    if (!data.get('consent')) return fail('consent');
    setInvalid(null);
    setError('');

    setSending(true);
    try {
      await joinWaitlist({ prenom, email, website: String(data.get('website') ?? '') });
    } catch {
      setSending(false);
      setError(ERRORS.network);
      return;
    }
    setDone(prenom);
    motion.current.celebrate();
  };

  return (
    <div className={s.hero} ref={rootRef}>
      <div className={s.arches} aria-hidden="true" />
      <div className={c('glow glow-a')} aria-hidden="true" />
      <div className={c('glow glow-b')} aria-hidden="true" />
      <div className={c('glow glow-c')} aria-hidden="true" />

      <div className={s.shell}>
      <section className={c('content')} aria-labelledby="signin-title">
            <span className={c('eyebrow')} data-intro="text">Bientôt disponible</span>
            <h1 id="signin-title" className={c('title')}>
              <span className={c('title-line')} data-intro="text">TilliT arrive</span>
              <span className={c('title-line')} data-intro="text">
                <span className={c('accent')}>bientôt.</span>
                <svg className={c('title-spark')} viewBox="0 0 40 40" aria-hidden="true">
                  <path d="M8 6l3 11M20 4l-2 12M30 13l-9 6" />
                </svg>
              </span>
            </h1>
            <p className={c('lead')} data-intro="text">
              On construit la manière la plus simple d’organiser un prêt d’argent entre proches,
              sans malaise ni relances gênantes.
            </p>

            <form className={c('form')} noValidate onSubmit={submit} hidden={done !== null}>
              <div className={c('fields')} data-intro="text">
                <label className={c('field')}>
                  <span className="sr-only">Prénom</span>
                  <svg className={c('field-icon')} viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4.5 20c.8-3.8 3.9-6 7.5-6s6.7 2.2 7.5 6" />
                  </svg>
                  <input
                    type="text"
                    name="prenom"
                    aria-invalid={invalid === 'prenom'}
                    onInput={() => clear('prenom')}
                    placeholder="Prénom"
                    autoComplete="given-name"
                    maxLength={60}
                    required
                  />
                </label>
                <label className={c('field')}>
                  <span className="sr-only">E-mail</span>
                  <svg className={c('field-icon')} viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="3" />
                    <path d="M4 7l8 6 8-6" />
                  </svg>
                  <input
                    type="email"
                    name="email"
                    aria-invalid={invalid === 'email'}
                    onInput={() => clear('email')}
                    placeholder="E-mail"
                    autoComplete="email"
                    inputMode="email"
                    maxLength={120}
                    required
                  />
                </label>
              </div>

              <label className={c('consent')} data-intro="text">
                <input
                  type="checkbox"
                  name="consent"
                  required
                  aria-invalid={invalid === 'consent'}
                  onChange={() => clear('consent')}
                />
                <span className={c('box')} aria-hidden="true">
                  <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
                </span>
                <span>Je consens à recevoir des e-mails pour être informé du lancement de TilliT.</span>
              </label>

              <button type="submit" className={c('submit')} data-intro="text" disabled={sending}>
                <span className={c('submit-label')}>{sending ? 'Inscription…' : 'Me prévenir du lancement'}</span>
                <svg className={c('submit-arrow')} viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4 10h11m-4-4.5L15.5 10 11 14.5" />
                </svg>
              </button>

              <p className={c('error')} role="alert" aria-live="assertive">
                {error}
              </p>

              {/* Champ piège anti-robots : invisible, un humain le laisse vide. */}
              <div className={c('hp')} aria-hidden="true">
                <label>Site web <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
              </div>
            </form>

            <div className={c('success')} role="status" hidden={done === null}>
              <img
                src={MASCOTS.merci.src}
                alt=""
                className={c('success-mascot')}
                width={MASCOTS.merci.width}
                height={MASCOTS.merci.height}
              />
              <div>
                <p className={c('success-title')}>{done ? `Merci ${done}, c’est noté\u00a0!` : 'Merci, c’est noté\u00a0!'}</p>
                <p className={c('success-text')}>On te prévient par e-mail dès que TilliT est disponible.</p>
              </div>
            </div>

            <p className={c('note')} data-intro="text">
              Ton prénom et ton e-mail servent uniquement à te prévenir du lancement. Ils sont conservés
              jusqu’à l’ouverture du service, et tu peux demander leur suppression à tout moment. En
              savoir plus&nbsp;: <Link to="/confidentialite">Confidentialité</Link>.
            </p>

            <p className={c('stores-title')} data-intro="text">Bientôt sur iOS et Android</p>
            <ul className={c('stores')} data-intro="text">
              <li className={c('store')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M16.37 12.73c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-2.99-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.150 9.14.76 1.1 1.670 2.34 2.860 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.010-1.12 2.760-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.4-3.66zM14.1 5.98c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.75-.96 2.79 1.02.08 2.05-.52 2.68-1.27z"
                  />
                </svg>
                <span className={c('store-text')}>
                  <span className={c('store-small')}>Bientôt</span>
                  <span className={c('store-big')}>App Store</span>
                </span>
              </li>
              <li className={c('store')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M3.6 2.3c-.2.2-.3.6-.3 1v17.4c0 .4.1.8.3 1l9.7-9.7L3.6 2.3zm10.8 10.8 2.6 2.6-11.3 6.4 8.7-9zm3.9-3.3 2.6 1.5c.8.5.8 1.2 0 1.7l-2.6 1.5-2.9-2.4 2.9-2.3zM5.7 1.9 17 8.3l-2.6 2.6-8.7-9z"
                  />
                </svg>
                <span className={c('store-text')}>
                  <span className={c('store-small')}>Bientôt</span>
                  <span className={c('store-big')}>Google Play</span>
                </span>
              </li>
            </ul>
          </section>

        <SignInVisual />
      </div>
    </div>
  );
}
