import type { Ui } from './en'
const and = (names: string[]) => names.join(' et ')
const fr: Ui = {
  language: 'Langue',
  device: 'Périphérique d’entrée',
  mouse: 'Souris',
  pad: 'Manette',
  soundOn: 'Activer le son',
  soundOff: 'Couper le son',
  games: 'Réglages des jeux',
  swap: 'Inverser les jeux',
  range: 'Stand de tir',
  canvas: 'Stand de tir pour tester la sensibilité',
  fps: 'Images par seconde et durée d’une image',
  whose: 'Quels réglages pilotent la caméra',
  switchSettings: 'Changer de réglages',
  reset: 'Réinitialiser le stand',
  mouseSettings: 'Réglages de la souris',
  padSettings: 'Réglages de la manette',
  rangeSettings: 'Réglages du stand',
  fullscreen: 'Plein écran',
  collapse: 'Quitter le plein écran',
  loading: 'Chargement du stand',
  storage: 'Enregistrer vos réglages dans ce navigateur ?',
  storageText:
    'Le site peut retenir vos jeux, la sensibilité et la langue pour la prochaine visite. Sans cookies ni suivi, et rien n’est envoyé.',
  storageYes: 'Enregistrer',
  storageNo: 'Ne pas enregistrer',
  storageLink: 'Stockage des données',
  close: 'Fermer',
  cm: 'cm',
  s: 's',
  ms: 'ms',

  from: 'Jeu d’origine',
  to: 'Jeu cible',
  resolution: 'Résolution',
  format: 'Format',
  own: 'Autre',
  width: 'Largeur',
  height: 'Hauteur',
  scaling: 'Mise à l’échelle',
  stretched: 'Étiré',
  bars: 'Bandes noires',
  wholeScreen: 'Tout l’écran',
  noStretch: 'VALORANT remplit l’écran, mais n’étire pas le monde.',
  pictureNote:
    'Mettez la même chose que dans le jeu. La résolution ne change que la netteté, et le format ne change pas la distance de souris pour un tour complet. Mais une image étirée bouge plus vite à l’horizontale : environ 33 % en 4:3 sur un écran 16:9. Pas avec des bandes noires. Le plein écran agrandit le stand sans changer sa résolution ni son format.',
  fov: 'Champ de vision en jeu',
  rotation: 'Rotation du stick',
  curve: 'Courbe de réponse',
  sens: 'Sensibilité',
  profileSens: 'Sensibilité dans le profil',
  joystickSens: 'Sensibilité du joystick',
  infantrySens: 'Sensibilité d’infanterie',
  lookSens: 'Sensibilité de la vue',
  dpi: 'DPI de la souris',
  horizontal: 'Horizontale',
  vertical: 'Verticale',
  cmTurn: 'cm/360°',
  sTurn: 's/360° dans le test',
  more: 'Avancé',
  copy: 'Copier',
  copyFailed: (value) => `Valeur à copier : ${value}`,

  unit: 'Multiplicateur de sensibilité',
  accel: 'Accélération de la souris',
  filtering: 'Filtrage de la souris',
  smoothing: 'Lissage de la souris',
  off: 'Non',
  on: 'Oui',
  processing:
    'Le stand reproduit le traitement de la souris de façon approchée. Pour un résultat reproductible, désactivez-le dans le jeu et ici.',
  stickMin: 'Min. du stick droit',
  stickMax: 'Max. du stick droit',
  centerDead: 'Zone morte centrale',
  axialDead: 'Zone morte axiale',
  maxInput: 'Seuil d’entrée max.',
  innerDead: 'Zone morte intérieure',
  rightDead: 'Zone morte à droite',
  ratio: 'Ratio de visée verticale',
  stickAccel: 'Accélération du stick',
  sideAccel: 'Accélération gauche / droite',
  lookAccel: 'Accélération de la vue',
  boost: 'Boost horizontal',
  boostY: 'Boost vertical',
  ramp: 'Temps de montée',
  zoomBoost: 'Boost horizontal en visée',
  zoomBoostY: 'Boost vertical en visée',
  zoomRamp: 'Temps de montée en visée',
  graph: 'Réponse du stick',
  rightStick: 'Stick droit',
  response: 'Réponse',
  graphNote: 'Le graphique montre la réponse approximative avant l’accélération.',
  fixedNote: 'Ce jeu utilise un modèle de réponse fixe.',
  autoOn: 'Ajustement automatique activé',
  autoOff: 'Ajuster la réponse automatiquement',

  measure: 'Affiner avec mes mesures',
  measureMouse:
    'Remplacez les exemples par la distance d’un tour complet avec deux réglages. Augmentez la sensibilité pour la seconde mesure.',
  measurePad:
    'Remplacez l’exemple par la durée d’un tour complet, stick à fond, après l’accélération. Désactivez le boost pendant la mesure.',
  sensN: (n) => `Sensibilité ${n}`,
  pathN: (n) => `Distance ${n}`,
  turnTime: 'Durée du tour',
  turnTime2: 'Durée du tour 2',
  second: 'Seconde mesure',

  search: 'Rechercher un jeu',
  notFound: 'Jeu introuvable',

  modelFailed: 'Impossible de charger le modèle. Rechargez la page. Le convertisseur reste disponible.',
  webglFailed:
    'Impossible de lancer la 3D. Vérifiez WebGL 2 et l’accélération matérielle du navigateur. Le convertisseur reste disponible.',
  matchTitle: 'Garder identique',
  matchTurn: 'Tour complet',
  matchView: 'Vitesse au viseur',
  mouseY: 'Sensibilité verticale',
  mouseYRatio: 'Multiplicateur vertical',
  mouseX: 'Multiplicateur horizontal',
  turned: 'Rotation depuis la réinitialisation',
  perTurn: 'pour 360°',
  connected: (name) => `${name} : manette connectée`,
  connect: 'Pour tester les réglages, connectez une manette et appuyez sur l’un de ses boutons.',
  padReady: 'Manette connectée',
  padWaiting: 'En attente d’une manette',
  start: 'Lancer le test',
  stop: 'Arrêter',
  finish: 'Terminer',
  resetShort: 'Réinitialiser',
  tips: (k) =>
    `${k.fire} : tirer, ${k.aim} : viser, ${k.weapon} : arme, ${k.zoom} : grossissement, ${k.change} : jeu`,
  lmb: 'Clic gauche',
  rmb: 'Clic droit',
  wheel: 'Molette',
  ads: 'Multiplicateur en visée',
  adsNone:
    'La formule de visée de ce jeu n’est pas publiée. Sur le stand, la vitesse au réticule reste la même qu’au jugé.',
  focal: 'Focal Length Sensitivity Scaling',
  zoomAll: 'Toutes les visées à la fois',
  adsFov: 'Champ de vision en visée',
  independent: 'Indépendant',
  affected: 'Affecté',
  noSights: 'Dans ce jeu, on ne vise pas au pistolet. Appuyez sur Q ou Y / △ pour prendre le fusil.',
  adsZoom: 'Sensibilité du zoom',
  adsScoped: 'Lunette',
  coefficient: 'Coefficient de distance de l’écran',
  similar: 'Similarité du stick',

  warn: {
    stick: 'Le maximum du stick doit être supérieur à la zone morte.',
    path: 'Augmentez la sensibilité pour la seconde mesure. La distance de la souris doit diminuer.',
    time: 'Augmentez la sensibilité pour la seconde mesure. La durée du tour doit diminuer.',
    limits: (min, max, step) =>
      `Plage autorisée : de ${min} à ${max}${step ? `, par pas de ${step}` : ''}.`,
    whole: (min, max) => `Nombres entiers uniquement, de ${min} à ${max}.`,
    newScale:
      'Une valeur comme 1,75 correspond à la nouvelle échelle de 0,10 à 4,00. Pour la saisir, choisissez Warzone, Black Ops 6, Black Ops 7 ou Modern Warfare 4.',
    invalid: 'Vérifiez les valeurs. La vitesse doit être supérieure à zéro.',
    outside: 'La vitesse sort de l’échelle du jeu cible. La valeur la plus proche est affichée.',
    rounding: (error) => `Écart de vitesse horizontale après arrondi : ${error} %.`,
    vertical: (error) => `Verticale : ${error} %.`,
    rough: (names) =>
      `Le coefficient de ${and(names)} est moins bien confirmé que les autres. Vérifiez un tour complet en jeu.`,
    siege: (value) =>
      `Pour une correspondance exacte, définissez MouseSensitivityMultiplierUnit=${value} dans GameSettings.ini.`,
    processed:
      'La sensibilité de base est affichée. Le traitement de l’entrée peut modifier le mouvement du viseur.',
    measured: 'Vos mesures pour le DPI et le champ de vision actuels sont utilisées.',
    setRatio: (value) => `Réglez Vertical Aim Ratio sur ${value} % dans le jeu cible.`,
    usedRatio: (value) => `Un Vertical Aim Ratio de ${value} % est supposé pour le jeu d’origine.`,
    view: 'Le mouvement de l’image au viseur est identique. Un tour complet demande une distance de souris différente dans chaque jeu.',
    noVertical:
      'Le jeu cible n’a pas de réglage vertical séparé pour la souris. La vitesse verticale sera celle de l’horizontale.',
    oneAxis:
      'Le jeu cible n’a qu’un réglage pour les deux axes. La vitesse horizontale est prioritaire.',
    unknown: (names) =>
      `La vitesse du stick n’est pas publiée pour ${and(names)}. C’est un point de départ, pas une conversion exacte. Chronométrez un tour complet et saisissez-le dans « Avancé ».`,
    community:
      'Les vitesses du stick de Call of Duty et d’Apex viennent de mesures publiques et sont approximatives.',
    extraYaw:
      'La vitesse de base d’Apex est convertie. L’accélération par défaut au bord du stick (Extra Yaw) ajoute 220°/s à l’horizontale.',
    alc: (yaw, pitch) =>
      `Plus précis avec Advanced Look Controls : Yaw Speed ${yaw}, Pitch Speed ${pitch}, Extra Yaw et Extra Pitch à 0.`,
    curve:
      'La courbe et les seuils du stick sont choisis ensemble pour obtenir la réponse la plus proche.',
    boost: 'Le boost au bord du stick est simulé séparément de la sensibilité de base.',
  },

  raw: 'Entrée directe de la souris (Raw Input)',
  rawOn:
    'Laissez cette option activée pour les jeux à entrée directe, même si la précision améliorée du pointeur est activée dans Windows. Le site demandera les mouvements sans accélération système.',
  rawOff:
    'Désactivez-la pour les jeux qui utilisent l’entrée système. L’accélération de Windows ne peut pas être détectée automatiquement et l’accès aux mouvements dépend du navigateur. Mesurez chaque mode séparément.',
  scale: 'Échelle du mouvement',
  scaleNote: (factor) =>
    `Correction actuelle ×${factor}. Indiquez à gauche le DPI réel de la souris. Appuyez sur le bouton, déplacez la souris en ligne droite d’exactement 10 cm vers la droite, puis appuyez sur Espace. Recommencez à une autre vitesse pour vérifier l’accélération.`,
  calibrate: 'Mesurer 10 cm',
  clearScale: 'Réinitialiser la correction',
  chooseMouse: 'Choisissez d’abord la souris et vérifiez le DPI',
  swipe: 'Déplacez la souris de 10 cm vers la droite et appuyez sur Espace',
  tooShort: 'Mouvement vers la droite insuffisant. Réessayez.',
  measuredScale: (factor) => `Correction mesurée ×${factor}`,
  labels: 'Noms des boutons',
  labelsAuto: 'Détecter automatiquement',
  labelsNote:
    'Les émulateurs comme DS4Windows et Steam Input font passer une manette PlayStation pour une manette Xbox. Dans ce cas, choisissez les noms vous-même.',
  claw: (shoulders, triggers) => `Inverser ${triggers} et ${shoulders} (prise claw)`,
  clawNote: (fire, aim, change) => `${fire} : tirer, ${aim} : viser, ${change} : changer de jeu.`,
  assist: 'Légère aide à la visée',
  assistNote:
    'Le stick ralentit un peu sur une cible. Désactivez-la pour comparer la vitesse pure du stick.',
  load: {
    title: 'Charger depuis le jeu',
    how: 'Copiez ce chemin. Cliquez sur le bouton ci-dessous, collez le chemin dans le champ « Nom du fichier » et appuyez sur Entrée. Sélectionnez ensuite tous les fichiers avec Ctrl+A. Le site trouve les bons.',
    inside: (path: string) =>
      `Les fichiers sont dans ${path}, à l’intérieur de ce dossier. Ouvrez d’abord ce dossier ou déposez-le ici.`,
    account: 'ID est un dossier avec un long numéro.',
    documents: 'Introuvable ? Windows peut placer Documents dans OneDrive.',
    local: 'Les fichiers sont lus dans votre navigateur et ne sont envoyés nulle part.',
    choose: 'Choisir les fichiers',
    drop: 'ou déposez ici les fichiers ou le dossier entier',
    which: 'Quels réglages charger ?',
    none: 'Aucun réglage de ce jeu trouvé. Vérifiez que les fichiers viennent du dossier ci-dessus.',
    done: 'Réglages chargés',
    check:
      'Réglages chargés. Ceux-ci n’ont pas pu être repris exactement, comparez-les avec le menu du jeu :',
  },
  together: 'Par des joueurs, pour des joueurs.',
  togetherText:
    'Une valeur inexacte ou un réglage manquant ? Écrivez-nous dans les Issues, améliorons-le ensemble.',
  togetherLink: 'Écrire dans Issues',
  interval: 'Déplacer une cible',
  onHit: 'Seulement si elle est touchée',
  aimColor: 'Couleur du viseur',
  rangeNote:
    'Les cibles et la direction du regard ne changent pas quand vous passez d’un jeu à l’autre. Seuls la sensibilité, le traitement de l’entrée et le champ de vision changent.',

  dpiChanged: 'DPI modifié. Refaites les mesures pour la nouvelle vitesse.',
  noLock: 'Ce navigateur ne peut pas capturer la souris. Ouvrez le site dans Chrome ou Edge.',
  rawUnconfirmed: 'Le navigateur n’a pas confirmé l’entrée directe. Vérifiez l’échelle du mouvement.',
  lockFailed:
    'La capture de la souris est indisponible. Réessayez ou désactivez l’entrée directe dans les réglages.',
  lockError: 'Impossible de capturer la souris. Réessayez ou modifiez les réglages d’entrée.',
  needPad: 'Connectez une manette à disposition standard et appuyez sur un bouton',
  title: (from, to) => `${from} → ${to} : convertisseur de sensibilité | Flickport`,

  curves: {
    standard: 'Standard',
    dynamic: 'Dynamique',
    linear: 'Linéaire',
    exponential: 'Exponentielle',
    sinusoidal: 'Sinusoïdale',
    bf14: 'BF1, BF4',
    bf1: 'BF1',
    bf4: 'BF4',
    bf3: 'BF3',
    bfbc2: 'BFBC2',
    bfbc: 'BFBC',
    bf2042: 'BF2042 Old, BFV',
    classic: 'Classique',
    steady: 'Stable',
    fine: 'Précise',
    fast: 'Haute vitesse',
    dual: 'Double zone',
    classicR6: 'Classique',
    updatedR6: 'Mise à jour',
  },
  helpTitle: 'Qu’est-ce que c’est ?',
  intervalNote:
    'À quelle fréquence la cible change de place toute seule. L’option de tir réussi signifie qu’elle attend votre tir.',
  // One plain explanation for every setting, opened with the question mark next to it.
  help: {
    match:
      'Tour complet : la souris parcourt la même distance pour 360° dans les deux jeux. Idéal pour les demi-tours et les gestes rapides. Vitesse au viseur : les petits mouvements paraissent aussi rapides à l’écran même si le champ de vision diffère. Idéal pour suivre une cible. À champ de vision égal, il n’y a aucune différence.',
    vertical:
      'Vitesse de la souris vers le haut et le bas. Selon le jeu, c’est une seconde sensibilité ou un multiplicateur de la principale. Reprenez la valeur du jeu. Jamais modifiée ? Laissez-la telle quelle.',
    horizontal:
      'Multiplicateur séparé pour tourner sur les côtés dans les réglages souris de Delta Force. Il vaut en général 1. Reprenez la valeur du jeu.',
    sens: 'La vitesse à laquelle la caméra tourne. Un nombre plus grand tourne plus vite. Saisissez le même nombre que dans le jeu.',
    y: 'La même chose pour regarder en haut et en bas. Un nombre plus grand monte et descend la caméra plus vite.',
    dpi: 'La sensibilité de la souris elle-même. À 1600 DPI, le curseur parcourt deux fois plus qu’à 800 pour le même geste. Regardez dans le logiciel de la souris ou sur le site du fabricant.',
    fov: 'Ce que vous voyez autour de vous. Un nombre plus grand montre plus sur les côtés, mais tout paraît plus petit. Dans la plupart des jeux, la vitesse de rotation ne change pas. Mettez la valeur du jeu.',
    curve:
      'Comment la caméra réagit quand vous inclinez le stick. Linéaire : à moitié incliné, moitié de la vitesse. Avec les autres courbes, une légère inclinaison tourne souvent plus lentement, ce qui aide à viser. Choisissez la même que dans le jeu.',
    ads: 'La vitesse de la caméra quand vous visez avec un viseur. Un nombre plus grand est plus rapide. Chaque zoom (1x, 2x, 4x) peut avoir sa valeur. Jamais modifié dans le jeu ? N’y touchez pas ici non plus.',
    focal:
      'Indique si un viseur plus puissant ralentit la caméra selon son zoom. Mettez la même chose que dans le jeu, séparément pour la souris et la manette. En général, c’est activé.',
    zoomAll:
      'Le multiplicateur commun à toutes les visées : ADS Sensitivity Multiplier dans Call of Duty, Zoom Aim Sensitivity dans Battlefield. Il multiplie la valeur de chaque zoom ci-dessus. Jamais modifié dans le jeu ? Laissez-le tel quel ici aussi.',
    adsFov:
      'Ce que montre le viseur quand vous changez le champ de vision. Indépendant : toujours la même chose dans le viseur. Affecté : plus la vue normale est large, plus celle du viseur l’est aussi. Mettez la même chose que dans le jeu.',
    coefficient:
      'Agit seulement quand vous visez avec un viseur, pas sur la vitesse normale. Ce n’est ni la distance à l’écran ni sa taille. Il choisit l’endroit de l’écran que vous atteignez avec le même geste, avec ou sans viseur : 0 est le centre, plus grand est plus près du bord. Un nombre plus grand accélère la visée. Un doute ? Gardez la valeur du jeu, souvent 133 ou 1.33, et 178 dans Battlefield 6.',
    unit: 'Un multiplicateur caché dans le fichier de réglages de Siege. Il multiplie la sensibilité de la souris : nombre doublé, vitesse doublée. Si vous n’avez pas modifié le fichier, laissez 0.02.',
    accel:
      'Plus le geste est brusque, plus la caméra va loin, même si la main parcourt la même distance. Le geste est alors difficile à mémoriser. Pour viser avec précision, mettez 0.',
    filtering:
      'Mélange le nouveau mouvement de la souris avec le précédent. La caméra est plus fluide, mais en retard. Pour une réponse rapide, mettez 0.',
    smoothing:
      'Enlève les petits tremblements de la souris, mais la caméra suit la main avec un léger retard. Pour viser avec précision, désactivez-le.',
    inner:
      'De combien il faut incliner le stick pour que la caméra commence à bouger. Elle bouge toute seule sans toucher le stick ? Augmentez. Sinon, gardez une valeur basse.',
    outer:
      'L’inclinaison à partir de laquelle le jeu considère le stick à fond. À 90, la vitesse maximale arrive un peu avant le bord. Votre stick n’atteint jamais la vitesse maximale ? Baissez.',
    axial:
      'Aide à déplacer la caméra bien droit. Quand vous poussez le stick vers le haut, le jeu ignore un léger écart sur le côté, et inversement. Un nombre plus grand facilite les lignes droites et complique les petites diagonales.',
    ratio:
      'La vitesse vers le haut et le bas par rapport à celle sur les côtés. 100 % est identique, 50 % est deux fois plus lent. Mettez la valeur du jeu.',
    acceleration:
      'Vitesse supplémentaire sur les côtés quand le stick est à fond. 0 % signifie aucun ajout. Un nombre plus grand vous retourne plus vite. Une légère inclinaison ne change pas. La formule exacte du jeu est inconnue, c’est donc approximatif.',
    lookAccel:
      'Stick à fond, la rotation sur les côtés commence plus lentement puis atteint la vitesse maximale. 0 % donne la vitesse maximale tout de suite. Un nombre plus grand signifie un départ plus lent.',
    boost:
      'Vitesse supplémentaire sur les côtés quand le stick est à fond. Utile pour se retourner vite. 0 signifie désactivé.',
    boostY:
      'Vitesse supplémentaire vers le haut et le bas quand le stick est à fond. 0 signifie désactivé.',
    ramp: 'Combien de secondes il faut tenir le stick à fond pour que l’ajout soit complet. 0 est immédiat. 0.5 signifie que la vitesse augmente pendant une demi-seconde.',
    auto: 'Le site choisit la courbe et les zones mortes du second jeu pour que le stick réagisse comme dans le premier. Si vous les changez à la main, l’ajustement s’arrête. Appuyez sur le bouton pour le rétablir.',
    measure:
      'Si la caméra tourne autrement ici que dans le jeu, mesurez un tour complet dans le jeu et saisissez-le. Le site utilisera vos chiffres. Pas de mesure ? Laissez désactivé.',
    point: 'La sensibilité réglée dans le jeu pendant la mesure.',
    path: 'Combien de centimètres la souris a parcourus sur la table pendant un tour complet du personnage. Mesurez avec une règle.',
    time: 'Combien de secondes dure un tour complet avec le stick à fond sur le côté. Le plus simple : chronométrez 5 tours et divisez par 5.',
    second:
      'Une autre mesure avec une sensibilité plus élevée. Avec deux mesures, le site calcule mieux les autres valeurs.',
  },
  notes: {
    cod: 'Les multiplicateurs sont calculés pour le type de sensibilité ADS Relative. Avec Legacy, les viseurs ne correspondront pas.',
    uni: 'Les multiplicateurs en visée sont calculés avec Uniform Soldier Aiming activé.',
    finals:
      'Réglez Focal Length Sensitivity Scaling ici comme dans le jeu. La conversion des multiplicateurs en visée en dépend.',
    destiny: 'Désactivez Mouse Smoothing dans les réglages du jeu.',
    delta:
      'La vitesse au jugé dépend du champ de vision et du coefficient de distance de l’écran. Reprenez les deux valeurs du jeu. Réglez ADS Sensitivity Type sur MDV.',
    arc: 'La vitesse dépend du champ de vision. Désactivez Mouse Smoothing. L’échelle du menu va de 0 à 100. S’il refuse les décimales, arrondissez la valeur.',
    marathon: 'Le menu n’accepte que des nombres entiers, un léger écart peut donc subsister.',
    wardogs:
      'Le curseur a une vitesse de base : la moitié du nombre n’est pas la moitié de la vitesse. Laissez Mouse Acceleration à 0.',
    tarkov:
      'La sensibilité en visée est indépendante de la normale et dépend aussi du viseur installé. Réglez-la au ressenti.',
    bf3: 'Le coefficient vient de deux mesures publiées. Le nombre est GstInput.MouseSensitivity dans le fichier PROF_SAVE_profile. Vérifiez un tour complet en jeu.',
    bf6: 'Les dixièmes se règlent avec les flèches. Le fichier de configuration enregistre cette valeur multipliée par 0,00075.',
    bf: 'Les dixièmes se règlent avec les flèches. Le fichier PROF_SAVE_profile enregistre cette valeur multipliée par 0,0015.',
    apex: 'Désactivez Mouse Acceleration dans les réglages du jeu.',
    fn: 'Indiquez la sensibilité X en pourcentage. Mettez la même valeur en Y pour une vitesse égale sur les deux axes.',
    r6: 'MouseSensitivityMultiplierUnit se trouve dans le fichier GameSettings.ini. La valeur par défaut est 0,02.',
    pubg: 'L’échelle du menu n’est pas linéaire et la vitesse dépend du champ de vision à la première personne.',
    rust: 'La vitesse dépend du champ de vision. Indiquez votre valeur graphics.fov.',
  },
}
export default fr
