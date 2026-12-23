import type { Page } from './en.ts'
const fr: Page = {
  title: 'Convertisseur de sensibilité souris et manette : PC, Xbox, PlayStation — Flickport',
  description:
    'Convertisseur de sensibilité gratuit pour souris, manettes Xbox et DualSense PlayStation : CS2, VALORANT, Call of Duty: Warzone, Apex, Fortnite, Overwatch 2, Rainbow Six Siege, Battlefield 6. Cm/360°, courbes de réponse, zones mortes et stand de tir 3D.',
  h1: 'Convertisseur de sensibilité souris et manette',
  tagline:
    'Transférez votre visée d’un jeu à l’autre et testez-la aussitôt sur un stand de tir 3D. Souris et manette.',
  about:
    'Convertisseur de sensibilité entre jeux pour souris, manettes Xbox et DualSense et DualShock 4 PlayStation, avec stand de tir 3D.',
  boot: 'Chargement du calculateur…',
  noscript: 'Activez JavaScript pour calculer la sensibilité.',
  nav: 'Projet',
  source: 'Code sur GitHub',
  report: 'Signaler un problème',
  discuss: 'Discussions',
  support: 'Soutenir sur Tribute',
  legal:
    'Projet non officiel. Les noms et logos des jeux appartiennent à leurs propriétaires. Vos données restent dans votre navigateur.',
  pairs: 'Conversions populaires',
  padPairs: 'Conversions pour manettes Xbox et PlayStation',
  padNote:
    'Compatible avec les manettes Xbox, DualSense et DualShock 4. Un nombre n’est affiché que si la vitesse du stick est connue dans les deux jeux.',
  questions: 'Questions et réponses',
  faq: [
    [
      'Comment convertir la sensibilité de CS2 vers VALORANT ?',
      'Divisez la valeur de CS2 par 3,18. Par exemple, 1,5 dans CS2 correspond à 0,471 dans VALORANT avec le même DPI. Le convertisseur fait de même pour toutes les paires de jeux et tient compte du DPI et du pas de réglage.',
    ],
    [
      'Comment convertir la sensibilité de la manette sur Xbox ou PlayStation ?',
      'Ouvrez l’onglet « Manette », choisissez votre jeu actuel, saisissez sa sensibilité, puis choisissez le nouveau jeu. Le résultat vaut pour Xbox, PlayStation et PC. Inutile de connecter une manette pour calculer : elle ne sert qu’à tester sur le stand.',
    ],
    [
      'La même sensibilité convient-elle sur Xbox et PlayStation ?',
      'Dans un même jeu, commencez avec les mêmes nombres. Les sticks diffèrent par leur position, leur résistance et leur usure. Vérifiez donc la zone morte après un changement de manette : baissez-la jusqu’à ce que la caméra bouge seule, puis remontez-la légèrement.',
    ],
    [
      'Comment convertir l’ancienne sensibilité Call of Duty 1–20 vers la nouvelle échelle ?',
      'Modern Warfare II et III utilisent une échelle de 1 à 20, tandis que Warzone et Black Ops 6 et 7 utilisent un multiplicateur de 0,10 à 4,00. Par exemple, 6 sur l’ancienne échelle correspond à 1,60 sur la nouvelle.',
    ],
    [
      'Que sont les cm/360° et l’eDPI ?',
      'Les cm/360° indiquent la distance parcourue par la souris pour un tour complet. Ce nombre se compare entre tous les jeux. L’eDPI est le DPI multiplié par la sensibilité. Il ne se compare qu’au sein d’un même jeu, car chaque jeu a sa propre unité.',
    ],
    [
      'Pourquoi la visée semble-t-elle différente avec les mêmes cm/360° ?',
      'Le plus souvent à cause du champ de vision : avec un angle large, l’image défile plus lentement alors que la rotation est identique. C’est pourquoi le stand change aussi le champ de vision quand vous changez de jeu.',
    ],
    [
      'Peut-on convertir les réglages de manette sur PlayStation et Xbox ?',
      'Oui. La sensibilité, les courbes de réponse et les zones mortes sont converties pour consoles et PC. La précision dépend du jeu, car les éditeurs publient rarement la vitesse de rotation. En l’absence de données, le site le signale et permet d’affiner le résultat au chronomètre.',
    ],
    [
      'Faut-il changer le DPI de la souris ?',
      'Non. Gardez votre DPI et changez seulement la sensibilité en jeu. Si le DPI est différent, indiquez-le pour le jeu cible et le résultat sera recalculé.',
    ],
  ],
}
export default fr
