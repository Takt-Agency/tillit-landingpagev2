import { Link } from 'react-router-dom';
import page from './Page.module.css';
import ui from '../components/ui/ui.module.css';
import Arrow from '../components/ui/Arrow';
import PageHero from '../components/PageHero/PageHero';
import { useTitle } from '../components/ui/useTitle';

export default function About() {
  useTitle('Pourquoi TilliT ?');

  return (
    <main id="contenu">
      <PageHero
        eyebrow="Qui sommes-nous ?"
        title="On se fait confiance. On en parle."
        lead="On a créé TilliT pour qu’un prêt entre proches reste un geste d’entraide, du premier virement au dernier remboursement."
        mascot
      />

      <div className={page.body}>
        <div className={`${page.inner} ${page.stack}`}>
          <section className={page.split} aria-labelledby="about-why">
            <h2 id="about-why">
              Pourquoi TilliT <span className={ui.accent}>existe</span>
            </h2>
            <div className={page.splitBody}>
              <p>
                On prête à un proche parce qu’on lui fait confiance. Mais dès qu’on demande « Tu penses
                pouvoir me rembourser quand ? », on peut entendre « Tu ne me fais pas confiance ? » C’est ce
                paradoxe qui nous a donné envie de créer TilliT.
              </p>
              <p>
                Fixer le montant et les dates ensemble, c’est une façon de respecter l’autre. La personne qui
                emprunte peut proposer un rythme qu’elle peut tenir. Celle qui prête sait quand elle pourra
                compter sur cet argent. Et si un imprévu arrive, chacun sait de quoi parler.
              </p>
            </div>
          </section>

          <section className={page.split} aria-labelledby="about-name">
            <h2 id="about-name">
              D’où vient <span className={ui.accent}>le nom ?</span>
            </h2>
            <div className={page.splitBody}>
              <p className={page.word} lang="no">
                tillit
              </p>
              <p>
                Tillit signifie « confiance » en norvégien et en suédois. Le dictionnaire de l’Académie
                norvégienne le rattache à un mot du vieux norrois qui évoquait le regard et l’estime. C’est
                cet égard pour l’autre qu’on veut garder quand on parle d’argent.
              </p>
              <p>
                Le mot se lit dans les deux sens, comme « kayak ». On y voit les deux côtés d’un même prêt :
                chacun doit pouvoir dire ce qui lui convient et retrouver le même accord.
              </p>
              <p className={page.sources}>
                <a href="https://naob.no/ordbok/tillit" target="_blank" rel="noopener noreferrer">
                  Dictionnaire de l’Académie norvégienne
                </a>{' '}
                ·{' '}
                <a
                  href="https://dictionary.cambridge.org/sv/ordbok/svenska-engelska/tillit"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Dictionnaire suédois de Cambridge
                </a>
              </p>
            </div>
          </section>

          <section className={page.closing} aria-labelledby="about-closing">
            <h2 id="about-closing">
              Le problème n’est jamais l’argent. <span className={ui.accent}>C’est le flou autour.</span>
            </h2>
            <p>
              Prêter de l’argent à un proche, c’est un geste d’amitié. Le cadre qu’on met autour, c’est un
              geste de respect.
            </p>
            <Link to="/signin" className={ui.btn}>
              Être prévenu du lancement
              <span className={ui.btnArrow}>
                <Arrow />
              </span>
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
