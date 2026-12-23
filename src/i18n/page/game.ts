import type { Lang } from '../langs.ts'

export type GameText = {
  title: (name: string) => string
  // `also` lists other names people search for, `list` lists other games.
  description: (name: string, also: string, list: string) => string
  h1: (name: string) => string
  tagline: (name: string) => string
  from: (name: string) => string
  to: (name: string) => string
  note: (name: string, sens: string) => string
  same: (name: string) => string
  sameNote: string
  facts: (name: string) => string
  names: string
  setting: string
  range: (min: string, max: string, step: string) => string
  scale: string
  turn: (sens: string) => string
  cm: string
  fov: string
  fovYes: string
  fovNo: string
  vertical: string
  aim: string
  aimNote: string
  data: string
  trust: Record<'high' | 'medium', string>
  pad: (name: string) => string
  all: string
  convert: (from: string, to: string) => string
  answer: (from: string, to: string, a: string, b: string) => string
  factor: (from: string, factor: string) => string
  fovQuestion: (name: string) => string
}
export const gameText: Record<Lang, GameText> = {
  en: {
    title: (n) => `${n} Sensitivity Converter: Mouse, cm/360° and ADS — Flickport`,
    description: (n, also, list) =>
      `Convert ${n}${also} mouse sensitivity to and from ${list} and more. Same cm/360°, aiming multipliers and a 3D range to check the result.`,
    h1: (n) => `${n} sensitivity converter`,
    tagline: (n) => `Move your aim from ${n} to another game or back and test it on a 3D range.`,
    from: (n) => `From ${n} to other games`,
    to: (n) => `From other games to ${n}`,
    note: (n, s) =>
      `Same DPI and the same cm/360°. Example for ${n} ${s}, open a pair to enter your own value.`,
    same: (n) => `Same sensitivity number as ${n}`,
    sameNote: 'These games use the same scale. Copy the number without any conversion.',
    facts: (n) => `${n} aim settings`,
    names: 'Also known as',
    setting: 'Menu setting',
    range: (a, b, s) => `${a} to ${b}, step ${s}`,
    scale: 'Scale',
    turn: (s) => `Full turn at ${s} and 800 DPI`,
    cm: 'cm',
    fov: 'Field of view changes hipfire speed',
    fovYes: 'Yes',
    fovNo: 'No',
    vertical: 'Separate vertical mouse setting',
    aim: 'Multipliers when aiming',
    aimNote: 'With these values the picture under the crosshair moves at the hipfire speed.',
    data: 'Confidence in the formula',
    trust: { high: 'High, several sources agree', medium: 'Medium, check one full turn in the game' },
    pad: (n) => `Convert ${n} controller settings`,
    all: 'Converters by game',
    convert: (a, b) => `How do I convert ${a} sensitivity to ${b}?`,
    answer: (a, b, x, y) => `${x} in ${a} equals ${y} in ${b} at the same DPI.`,
    factor: (a, k) => ` Multiply your ${a} value by ${k} and round it to the menu step.`,
    fovQuestion: (n) => `Does field of view change mouse speed in ${n}?`,
  },
  ru: {
    title: (n) => `Конвертер чувствительности ${n}: мышь, см/360° и прицелы — Flickport`,
    description: (n, also, list) =>
      `Перенос сенсы ${n}${also} в ${list} и другие игры и обратно. Одинаковые см/360°, множители прицеливания и 3D-полигон для проверки.`,
    h1: (n) => `Конвертер чувствительности ${n}`,
    tagline: (n) =>
      `Перенесите прицел из ${n} в другую игру или обратно и проверьте его на 3D-полигоне.`,
    from: (n) => `Из ${n} в другие игры`,
    to: (n) => `Из других игр в ${n}`,
    note: (n, s) =>
      `При том же DPI и тех же см/360°. Пример для ${n} со значением ${s}. Откройте пару, чтобы ввести своё.`,
    same: (n) => `Та же чувствительность, что в ${n}`,
    sameNote: 'У этих игр одинаковая шкала. Число можно переписать без пересчёта.',
    facts: (n) => `Настройки прицела в ${n}`,
    names: 'Другие названия',
    setting: 'Настройка в меню',
    range: (a, b, s) => `от ${a} до ${b}, шаг ${s}`,
    scale: 'Шкала',
    turn: (s) => `Полный оборот при ${s} и 800 DPI`,
    cm: 'см',
    fov: 'Поле зрения меняет скорость от бедра',
    fovYes: 'Да',
    fovNo: 'Нет',
    vertical: 'Отдельная вертикальная настройка мыши',
    aim: 'Множители прицеливания',
    aimNote:
      'С этими значениями картинка у прицела движется с той же скоростью, что и при стрельбе от бедра.',
    data: 'Надёжность формулы',
    trust: {
      high: 'Высокая, несколько источников совпадают',
      medium: 'Средняя, проверьте один полный оборот в игре',
    },
    pad: (n) => `Перенести настройки геймпада ${n}`,
    all: 'Конвертеры по играм',
    convert: (a, b) => `Как перенести чувствительность из ${a} в ${b}?`,
    answer: (a, b, x, y) => `${x} в ${a} — это ${y} в ${b} при том же DPI.`,
    factor: (a, k) => ` Умножьте своё значение из ${a} на ${k} и округлите до шага меню.`,
    fovQuestion: (n) => `Влияет ли поле зрения на скорость мыши в ${n}?`,
  },
  es: {
    title: (n) => `Conversor de sensibilidad de ${n}: ratón, cm/360° y ADS — Flickport`,
    description: (n, also, list) =>
      `Convierte la sensibilidad de ${n}${also} a ${list} y más juegos, o al revés. Mismos cm/360°, multiplicadores al apuntar y campo de tiro 3D para comprobarla.`,
    h1: (n) => `Conversor de sensibilidad de ${n}`,
    tagline: (n) =>
      `Lleva tu puntería de ${n} a otro juego, o al revés, y pruébala en un campo de tiro 3D.`,
    from: (n) => `De ${n} a otros juegos`,
    to: (n) => `De otros juegos a ${n}`,
    note: (n, s) =>
      `Con los mismos DPI y cm/360°. Ejemplo para ${n} con ${s}. Abre un par para usar tu valor.`,
    same: (n) => `Mismo número de sensibilidad que ${n}`,
    sameNote: 'Estos juegos usan la misma escala. Copia el número sin convertirlo.',
    facts: (n) => `Ajustes de puntería de ${n}`,
    names: 'Otros nombres',
    setting: 'Ajuste del menú',
    range: (a, b, s) => `de ${a} a ${b}, paso ${s}`,
    scale: 'Escala',
    turn: (s) => `Giro completo con ${s} y 800 DPI`,
    cm: 'cm',
    fov: 'El campo de visión cambia la velocidad sin apuntar',
    fovYes: 'Sí',
    fovNo: 'No',
    vertical: 'Ajuste vertical propio para el ratón',
    aim: 'Multiplicadores al apuntar',
    aimNote: 'Con estos valores la imagen en la mira se mueve a la misma velocidad que sin apuntar.',
    data: 'Fiabilidad de la fórmula',
    trust: {
      high: 'Alta, coinciden varias fuentes',
      medium: 'Media, comprueba un giro completo en el juego',
    },
    pad: (n) => `Convertir los ajustes de mando de ${n}`,
    all: 'Conversores por juego',
    convert: (a, b) => `¿Cómo paso la sensibilidad de ${a} a ${b}?`,
    answer: (a, b, x, y) => `${x} en ${a} equivale a ${y} en ${b} con los mismos DPI.`,
    factor: (a, k) => ` Multiplica tu valor de ${a} por ${k} y redondéalo al paso del menú.`,
    fovQuestion: (n) => `¿El campo de visión cambia la velocidad del ratón en ${n}?`,
  },
  de: {
    title: (n) => `${n} Sensitivity-Rechner: Maus, cm/360° und ADS — Flickport`,
    description: (n, also, list) =>
      `Rechne die Maus-Sensitivity von ${n}${also} in ${list} und weitere Spiele um, oder zurück. Gleiche cm/360°, Multiplikatoren beim Zielen und 3D-Schießstand zum Testen.`,
    h1: (n) => `Sensitivity-Rechner für ${n}`,
    tagline: (n) =>
      `Übertrage dein Aim von ${n} in ein anderes Spiel oder zurück und teste es am 3D-Schießstand.`,
    from: (n) => `Von ${n} in andere Spiele`,
    to: (n) => `Von anderen Spielen zu ${n}`,
    note: (n, s) =>
      `Bei gleicher DPI und gleichen cm/360°. Beispiel für ${n} mit ${s}. Öffne ein Paar, um deinen Wert einzugeben.`,
    same: (n) => `Gleicher Sensitivity-Wert wie in ${n}`,
    sameNote: 'Diese Spiele nutzen dieselbe Skala. Übernimm die Zahl ohne Umrechnung.',
    facts: (n) => `Ziel-Einstellungen in ${n}`,
    names: 'Andere Namen',
    setting: 'Einstellung im Menü',
    range: (a, b, s) => `${a} bis ${b}, Schritt ${s}`,
    scale: 'Skala',
    turn: (s) => `Volle Drehung bei ${s} und 800 DPI`,
    cm: 'cm',
    fov: 'Sichtfeld ändert das Tempo aus der Hüfte',
    fovYes: 'Ja',
    fovNo: 'Nein',
    vertical: 'Eigene vertikale Mauseinstellung',
    aim: 'Multiplikatoren beim Zielen',
    aimNote: 'Mit diesen Werten bewegt sich das Bild am Fadenkreuz so schnell wie aus der Hüfte.',
    data: 'Zuverlässigkeit der Formel',
    trust: {
      high: 'Hoch, mehrere Quellen stimmen überein',
      medium: 'Mittel, prüfe eine volle Drehung im Spiel',
    },
    pad: (n) => `Controller-Einstellungen von ${n} umrechnen`,
    all: 'Rechner nach Spiel',
    convert: (a, b) => `Wie rechne ich die Sensitivity von ${a} in ${b} um?`,
    answer: (a, b, x, y) => `${x} in ${a} entspricht ${y} in ${b} bei gleicher DPI.`,
    factor: (a, k) => ` Multipliziere deinen Wert aus ${a} mit ${k} und runde ihn auf den Menüschritt.`,
    fovQuestion: (n) => `Ändert das Sichtfeld die Mausgeschwindigkeit in ${n}?`,
  },
  fr: {
    title: (n) => `Convertisseur de sensibilité ${n} : souris, cm/360° et ADS — Flickport`,
    description: (n, also, list) =>
      `Convertissez la sensibilité souris de ${n}${also} vers ${list} et d’autres jeux, ou l’inverse. Mêmes cm/360°, multiplicateurs en visée et stand de tir 3D pour vérifier.`,
    h1: (n) => `Convertisseur de sensibilité ${n}`,
    tagline: (n) =>
      `Transférez votre visée de ${n} vers un autre jeu, ou l’inverse, et testez-la sur un stand de tir 3D.`,
    from: (n) => `De ${n} vers d’autres jeux`,
    to: (n) => `D’autres jeux vers ${n}`,
    note: (n, s) =>
      `Avec les mêmes DPI et cm/360°. Exemple pour ${n} à ${s}. Ouvrez une paire pour saisir votre valeur.`,
    same: (n) => `Même valeur de sensibilité que ${n}`,
    sameNote: 'Ces jeux utilisent la même échelle. Recopiez la valeur sans conversion.',
    facts: (n) => `Réglages de visée de ${n}`,
    names: 'Autres noms',
    setting: 'Réglage du menu',
    range: (a, b, s) => `de ${a} à ${b}, pas de ${s}`,
    scale: 'Échelle',
    turn: (s) => `Tour complet à ${s} et 800 DPI`,
    cm: 'cm',
    fov: 'Le champ de vision change la vitesse au jugé',
    fovYes: 'Oui',
    fovNo: 'Non',
    vertical: 'Réglage vertical séparé pour la souris',
    aim: 'Multiplicateurs en visée',
    aimNote: 'Avec ces valeurs, l’image au viseur bouge à la même vitesse qu’au jugé.',
    data: 'Fiabilité de la formule',
    trust: {
      high: 'Élevée, plusieurs sources concordent',
      medium: 'Moyenne, vérifiez un tour complet en jeu',
    },
    pad: (n) => `Convertir les réglages manette de ${n}`,
    all: 'Convertisseurs par jeu',
    convert: (a, b) => `Comment convertir la sensibilité de ${a} vers ${b} ?`,
    answer: (a, b, x, y) => `${x} dans ${a} correspond à ${y} dans ${b} avec les mêmes DPI.`,
    factor: (a, k) => ` Multipliez votre valeur de ${a} par ${k}, puis arrondissez au pas du menu.`,
    fovQuestion: (n) => `Le champ de vision change-t-il la vitesse de la souris dans ${n} ?`,
  },
  zh: {
    title: (n) => `${n} 灵敏度转换器：鼠标、cm/360° 与开镜 — Flickport`,
    description: (n, also, list) =>
      `将 ${n}${also} 的鼠标灵敏度与 ${list} 等游戏互相转换。cm/360° 保持一致，支持瞄准倍率，并可在 3D 靶场中验证。`,
    h1: (n) => `${n} 灵敏度转换器`,
    tagline: (n) => `在 ${n} 与其他游戏之间转换瞄准手感，并在 3D 靶场中立即测试。`,
    from: (n) => `${n} 转其他游戏`,
    to: (n) => `其他游戏转 ${n}`,
    note: (n, s) => `DPI 与 cm/360° 相同。以 ${n} 的 ${s} 为例，打开任一组合即可输入自己的数值。`,
    same: (n) => `与 ${n} 灵敏度数值相同的游戏`,
    sameNote: '这些游戏使用相同的标尺，直接照抄数值即可。',
    facts: (n) => `${n} 瞄准设置`,
    names: '其他名称',
    setting: '菜单设置',
    range: (a, b, s) => `${a} 至 ${b}，步长 ${s}`,
    scale: '标尺',
    turn: (s) => `灵敏度 ${s}、800 DPI 转一整圈`,
    cm: '厘米',
    fov: '视野会改变腰射速度',
    fovYes: '是',
    fovNo: '否',
    vertical: '单独的鼠标垂直设置',
    aim: '瞄准倍率',
    aimNote: '使用这些数值时，准星处画面的移动速度与腰射相同。',
    data: '公式可信度',
    trust: { high: '高，多个来源一致', medium: '中，请在游戏中核对一整圈' },
    pad: (n) => `转换 ${n} 手柄设置`,
    all: '按游戏选择转换器',
    convert: (a, b) => `如何把 ${a} 的灵敏度转换到 ${b}？`,
    answer: (a, b, x, y) => `DPI 相同时，${a} 的 ${x} 等于 ${b} 的 ${y}。`,
    factor: (a, k) => `将 ${a} 的数值乘以 ${k}，再按菜单步长取整。`,
    fovQuestion: (n) => `${n} 的视野会影响鼠标速度吗？`,
  },
}
