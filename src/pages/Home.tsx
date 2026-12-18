import { useState } from 'react';
import Hero from '../components/Hero/Hero';
import Confiance from '../components/Confiance/Confiance';
import Partners from '../components/Partners/Partners';
import Exemples from '../components/Exemples/Exemples';
import Parcours from '../components/Parcours/Parcours';
import FaqTeaser from '../components/FaqTeaser/FaqTeaser';
import GuidesTeaser from '../components/GuidesTeaser/GuidesTeaser';
import Waitlist from '../components/Waitlist/Waitlist';
import type { Mode } from '../components/ui/RoleToggle';

export default function Home() {
  // "Je prête / J'emprunte": one choice for the hero, the demo and the examples
  const [role, setRole] = useState<Mode>('lend');

  return (
    <main id="contenu">
      <Hero role={role} onRole={setRole} />
      <Confiance />
      <Parcours role={role} onRole={setRole} />
      <Exemples role={role} onRole={setRole} />
      <FaqTeaser />
      <GuidesTeaser />
      <Partners />
      <Waitlist />
    </main>
  );
}
