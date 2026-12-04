import SignIn from '../components/SignIn/SignIn';
import s from '../components/SignIn/SignIn.module.css';
import { useTitle } from '../components/ui/useTitle';

export default function SignInPage() {
  useTitle('TilliT arrive bientôt · Être prévenu du lancement');

  return (
    <main id="contenu" className={s.page}>
      <SignIn />
    </main>
  );
}
