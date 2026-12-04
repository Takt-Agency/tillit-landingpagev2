// The situations of the mascot (source: the "Mascotte" folder, white background removed, WebP).
// Generated list: one entry per file of src/assets/mascottes, with its size so the page
// keeps the room before the image is loaded.
import aTerre1 from '../../assets/mascottes/a-terre-1.webp';
import aTerre from '../../assets/mascottes/a-terre.webp';
import anticipe from '../../assets/mascottes/anticipe.webp';
import attentive from '../../assets/mascottes/attentive.webp';
import celebration from '../../assets/mascottes/celebration.webp';
import confiante from '../../assets/mascottes/confiante.webp';
import coupDeCoeur from '../../assets/mascottes/coup-de-coeur.webp';
import desaccord from '../../assets/mascottes/desaccord.webp';
import enAttente from '../../assets/mascottes/en-attente.webp';
import enCourse from '../../assets/mascottes/en-course.webp';
import grave from '../../assets/mascottes/grave.webp';
import guide1 from '../../assets/mascottes/guide-1.webp';
import guide from '../../assets/mascottes/guide.webp';
import heureuse1 from '../../assets/mascottes/heureuse-1.webp';
import heureuse from '../../assets/mascottes/heureuse.webp';
import inquiete from '../../assets/mascottes/inquiete.webp';
import merci from '../../assets/mascottes/merci.webp';
import planDeTravail21 from '../../assets/mascottes/plan-de-travail-21.webp';
import preoccupee from '../../assets/mascottes/preoccupee.webp';
import proposition from '../../assets/mascottes/proposition.webp';
import reamenagee from '../../assets/mascottes/reamenagee.webp';
import relanceDouce from '../../assets/mascottes/relance-douce.webp';
import signature from '../../assets/mascottes/signature.webp';
import soulagee from '../../assets/mascottes/soulagee.webp';
import tiers from '../../assets/mascottes/tiers.webp';
import tillitmascotte from '../../assets/mascottes/tillitmascotte.webp';

export const MASCOTS = {
  'a-terre-1': { src: aTerre1, width: 900, height: 684 },
  'a-terre': { src: aTerre, width: 900, height: 555 },
  'anticipe': { src: anticipe, width: 900, height: 766 },
  'attentive': { src: attentive, width: 778, height: 900 },
  'celebration': { src: celebration, width: 900, height: 836 },
  'confiante': { src: confiante, width: 900, height: 868 },
  'coup-de-coeur': { src: coupDeCoeur, width: 885, height: 900 },
  'desaccord': { src: desaccord, width: 900, height: 586 },
  'en-attente': { src: enAttente, width: 900, height: 892 },
  'en-course': { src: enCourse, width: 900, height: 722 },
  'grave': { src: grave, width: 737, height: 900 },
  'guide-1': { src: guide1, width: 900, height: 712 },
  'guide': { src: guide, width: 900, height: 730 },
  'heureuse-1': { src: heureuse1, width: 831, height: 900 },
  'heureuse': { src: heureuse, width: 831, height: 900 },
  'inquiete': { src: inquiete, width: 759, height: 901 },
  'merci': { src: merci, width: 748, height: 900 },
  'plan-de-travail-21': { src: planDeTravail21, width: 900, height: 889 },
  'preoccupee': { src: preoccupee, width: 614, height: 900 },
  'proposition': { src: proposition, width: 794, height: 900 },
  'reamenagee': { src: reamenagee, width: 686, height: 900 },
  'relance-douce': { src: relanceDouce, width: 873, height: 900 },
  'signature': { src: signature, width: 900, height: 787 },
  'soulagee': { src: soulagee, width: 854, height: 901 },
  'tiers': { src: tiers, width: 900, height: 749 },
  'tillitmascotte': { src: tillitmascotte, width: 831, height: 900 },
} as const;

export type MascotName = keyof typeof MASCOTS;
