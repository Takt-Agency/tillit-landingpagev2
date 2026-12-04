import Hero from '../components/Hero/Hero';
import Confiance from '../components/Confiance/Confiance';
import Partners from '../components/Partners/Partners';
import Exemples from '../components/Exemples/Exemples';
import Parcours from '../components/Parcours/Parcours';
import MoneyFlow from '../components/MoneyFlow/MoneyFlow';
import FaqTeaser from '../components/FaqTeaser/FaqTeaser';
import GuidesTeaser from '../components/GuidesTeaser/GuidesTeaser';
import Waitlist from '../components/Waitlist/Waitlist';

export default function Home() {
  return (
    <main id="contenu">
      <Hero />
      <Confiance />
      <Exemples />
      <Parcours />
      <MoneyFlow />
      <FaqTeaser />
      <GuidesTeaser />
      <Partners />
      <Waitlist />
    </main>
  );
}
