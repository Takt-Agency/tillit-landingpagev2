import Hero from '../components/Hero/Hero';
import Confiance from '../components/Confiance/Confiance';
import Partners from '../components/Partners/Partners';
import Exemples from '../components/Exemples/Exemples';
import Parcours from '../components/Parcours/Parcours';

export default function Home() {
  return (
    <main id="contenu">
      <Hero />
      <Confiance />
      <Exemples />
      <Parcours />
      {/* always the last section of the page */}
      <Partners />
    </main>
  );
}
