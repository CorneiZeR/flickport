import type { Ui } from './en'
const and = (names: string[]) => names.join(' und ')
const de: Ui = {
  language: 'Sprache',
  device: 'Eingabegerät',
  mouse: 'Maus',
  pad: 'Controller',
  soundOn: 'Ton einschalten',
  soundOff: 'Ton ausschalten',
  games: 'Spieleinstellungen',
  swap: 'Spiele tauschen',
  range: 'Schießstand',
  canvas: 'Schießstand zum Testen der Empfindlichkeit',
  fps: 'Bilder pro Sekunde und Bildzeit',
  whose: 'Wessen Einstellungen die Kamera steuern',
  switchSettings: 'Einstellungen wechseln',
  reset: 'Schießstand zurücksetzen',
  mouseSettings: 'Mauseinstellungen',
  padSettings: 'Controller-Einstellungen',
  rangeSettings: 'Schießstand-Einstellungen',
  fullscreen: 'Vollbild',
  collapse: 'Vollbild beenden',
  loading: 'Schießstand wird geladen',
  storage: 'Einstellungen in diesem Browser speichern?',
  storageText:
    'Die Seite kann sich Spiele, Empfindlichkeit und Sprache für den nächsten Besuch merken. Keine Cookies, kein Tracking, es wird nichts gesendet.',
  storageYes: 'Speichern',
  storageNo: 'Nicht speichern',
  storageLink: 'Datenspeicherung',
  close: 'Schließen',
  cm: 'cm',
  s: 's',
  ms: 'ms',

  from: 'Ausgangsspiel',
  to: 'Zielspiel',
  resolution: 'Auflösung',
  format: 'Seitenverhältnis',
  own: 'Eigene',
  width: 'Breite',
  height: 'Höhe',
  scaling: 'Skalierung',
  stretched: 'Gestreckt',
  bars: 'Schwarze Balken',
  wholeScreen: 'Ganzer Bildschirm',
  noStretch: 'VALORANT füllt den Bildschirm, streckt die Spielwelt aber nicht.',
  pictureNote:
    'Stelle es wie im Spiel ein. Die Auflösung ändert nur die Schärfe, und das Seitenverhältnis ändert den Mausweg für eine volle Drehung nicht. Ein gestrecktes Bild bewegt sich aber seitlich schneller: bei 4:3 auf einem 16:9-Monitor um etwa 33 %. Mit schwarzen Balken nicht. Vollbild vergrößert den Schießstand, Auflösung und Format bleiben gleich.',
  fov: 'Sichtfeld im Spiel',
  rotation: 'Stick-Drehung',
  curve: 'Reaktionskurve',
  sens: 'Empfindlichkeit',
  profileSens: 'Empfindlichkeit im Profil',
  joystickSens: 'Joystick-Empfindlichkeit',
  infantrySens: 'Infanterie-Empfindlichkeit',
  lookSens: 'Umsehempfindlichkeit',
  dpi: 'Maus-DPI',
  horizontal: 'Horizontal',
  vertical: 'Vertikal',
  cmTurn: 'cm/360°',
  sTurn: 's/360° im Test',
  more: 'Erweitert',
  copy: 'Kopieren',
  copyFailed: (value) => `Wert zum Kopieren: ${value}`,

  unit: 'Empfindlichkeitsmultiplikator',
  accel: 'Mausbeschleunigung',
  filtering: 'Mausfilterung',
  smoothing: 'Mausglättung',
  off: 'Aus',
  on: 'Ein',
  processing:
    'Der Schießstand bildet die Mausverarbeitung nur annähernd nach. Schalte sie für wiederholbare Ergebnisse im Spiel und hier aus.',
  stickMin: 'Rechter Stick min.',
  stickMax: 'Rechter Stick max.',
  centerDead: 'Zentrale Totzone',
  axialDead: 'Axiale Totzone',
  maxInput: 'Schwelle max. Eingabe',
  innerDead: 'Innere Totzone',
  rightDead: 'Totzone rechts',
  ratio: 'Vertikales Zielverhältnis',
  stickAccel: 'Stick-Beschleunigung',
  sideAccel: 'Beschleunigung links / rechts',
  lookAccel: 'Umsehbeschleunigung',
  boost: 'Horizontaler Boost',
  boostY: 'Vertikaler Boost',
  ramp: 'Anlaufzeit',
  zoomBoost: 'Horizontaler Boost beim Zielen',
  zoomBoostY: 'Vertikaler Boost beim Zielen',
  zoomRamp: 'Anlaufzeit beim Zielen',
  graph: 'Stick-Reaktion',
  rightStick: 'Rechter Stick',
  response: 'Reaktion',
  graphNote: 'Das Diagramm zeigt die ungefähre Reaktion vor der Beschleunigung.',
  fixedNote: 'Für dieses Spiel gilt ein festes Reaktionsmodell.',
  autoOn: 'Automatischer Abgleich ist an',
  autoOff: 'Reaktion automatisch abgleichen',

  measure: 'Mit eigenen Messungen verfeinern',
  measureMouse:
    'Ersetze die Beispiele durch den Weg für eine volle Drehung bei zwei Einstellungen. Wähle für die zweite Messung eine höhere Empfindlichkeit.',
  measurePad:
    'Ersetze das Beispiel durch die Zeit für eine volle Drehung bei voll ausgelenktem Stick, nach der Beschleunigung. Schalte den Boost während der Messung aus.',
  sensN: (n) => `Empfindlichkeit ${n}`,
  pathN: (n) => `Weg ${n}`,
  turnTime: 'Drehzeit',
  turnTime2: 'Drehzeit 2',
  second: 'Zweite Messung',

  search: 'Spiel suchen',
  notFound: 'Spiel nicht gefunden',

  modelFailed:
    'Das Modell konnte nicht geladen werden. Lade die Seite neu. Der Rechner funktioniert weiterhin.',
  webglFailed:
    '3D konnte nicht gestartet werden. Prüfe WebGL 2 und die Hardwarebeschleunigung im Browser. Der Rechner funktioniert weiterhin.',
  matchTitle: 'Gleich bleibt',
  matchTurn: 'Volle Drehung',
  matchView: 'Tempo am Fadenkreuz',
  mouseY: 'Vertikale Empfindlichkeit',
  mouseYRatio: 'Vertikaler Multiplikator',
  mouseX: 'Horizontaler Multiplikator',
  turned: 'Drehung seit dem letzten Zurücksetzen',
  perTurn: 'pro 360°',
  connected: (name) => `${name} verbunden`,
  connect:
    'Um die Einstellungen auf dem Schießstand zu testen, verbinde einen Controller und drücke eine beliebige Taste.',
  padReady: 'Controller verbunden',
  padWaiting: 'Warten auf Controller',
  start: 'Test starten',
  stop: 'Stoppen',
  finish: 'Beenden',
  resetShort: 'Zurücksetzen',
  tips: (k) =>
    `${k.fire}: schießen, ${k.aim}: zielen, ${k.weapon}: Waffe, ${k.zoom}: Zoomstufe, ${k.change}: Spiel`,
  lmb: 'Linksklick',
  rmb: 'Rechtsklick',
  wheel: 'Mausrad',
  ads: 'Multiplikator beim Zielen',
  adsNone:
    'Die Zielformel dieses Spiels ist nicht veröffentlicht. Auf dem Schießstand bleibt die Geschwindigkeit am Fadenkreuz wie aus der Hüfte.',
  focal: 'Focal Length Sensitivity Scaling',
  zoomAll: 'Alle Visiere zusammen',
  adsFov: 'Sichtfeld beim Zielen',
  independent: 'Unabhängig',
  affected: 'Abhängig',
  noSights: 'In diesem Spiel zielt man mit Pistolen nicht. Drücke Q oder Y / △ für das Gewehr.',
  adsZoom: 'Zoom-Empfindlichkeit',
  adsScoped: 'Zielfernrohr',
  coefficient: 'Monitordistanz-Koeffizient',
  similar: 'Übereinstimmung der Stick-Reaktion',

  warn: {
    stick: 'Das Stick-Maximum muss größer sein als die Totzone.',
    path: 'Wähle für die zweite Messung eine höhere Empfindlichkeit. Der Mausweg muss kürzer werden.',
    time: 'Wähle für die zweite Messung eine höhere Empfindlichkeit. Die Drehzeit muss kürzer werden.',
    limits: (min, max, step) =>
      `Erlaubter Bereich: ${min} bis ${max}${step ? `, Schrittweite ${step}` : ''}.`,
    whole: (min, max) => `Nur ganze Zahlen von ${min} bis ${max}.`,
    newScale:
      'Ein Wert wie 1,75 gehört zur neuen Skala von 0,10 bis 4,00. Wähle dafür Warzone, Black Ops 6, Black Ops 7 oder Modern Warfare 4.',
    invalid: 'Prüfe die Werte. Die Geschwindigkeit muss größer als null sein.',
    outside:
      'Die Geschwindigkeit liegt außerhalb der Skala des Zielspiels. Der nächstliegende Wert wird angezeigt.',
    rounding: (error) => `Horizontale Abweichung nach dem Runden: ${error} %.`,
    vertical: (error) => `Vertikal: ${error} %.`,
    rough: (names) =>
      `Der Faktor für ${and(names)} ist weniger gut belegt als die übrigen. Prüfe eine volle Drehung im Spiel.`,
    siege: (value) =>
      `Für eine exakte Übereinstimmung setze MouseSensitivityMultiplierUnit=${value} in GameSettings.ini.`,
    processed:
      'Angezeigt wird die Grundempfindlichkeit. Die Eingabeverarbeitung kann die Zielbewegung verändern.',
    measured: 'Deine Messungen für die aktuelle DPI und das aktuelle Sichtfeld werden verwendet.',
    setRatio: (value) => `Stelle im Zielspiel Vertical Aim Ratio auf ${value} %.`,
    usedRatio: (value) => `Für das Ausgangsspiel wird Vertical Aim Ratio ${value} % angenommen.`,
    view: 'Abgeglichen wird die Bildbewegung am Fadenkreuz. Eine volle Drehung braucht in jedem Spiel einen anderen Mausweg.',
    noVertical:
      'Das Zielspiel hat keine eigene vertikale Mauseinstellung. Nach oben und unten gilt die horizontale Geschwindigkeit.',
    oneAxis:
      'Das Zielspiel hat eine gemeinsame Einstellung für beide Achsen. Die horizontale Geschwindigkeit hat Vorrang.',
    unknown: (names) =>
      `Für ${and(names)} ist keine Stick-Geschwindigkeit veröffentlicht. Das ist ein Ausgangspunkt, keine exakte Umrechnung. Stoppe eine volle Drehung und trage die Zeit unter „Erweitert“ ein.`,
    community:
      'Die Stick-Geschwindigkeiten für Call of Duty und Apex stammen aus öffentlichen Messungen und sind Näherungswerte.',
    extraYaw:
      'Umgerechnet wird die Grundgeschwindigkeit von Apex. Die Standardbeschleunigung am Stick-Rand (Extra Yaw) kommt mit weiteren 220°/s horizontal hinzu.',
    alc: (yaw, pitch) =>
      `Genauer mit Advanced Look Controls: Yaw Speed ${yaw}, Pitch Speed ${pitch}, Extra Yaw und Extra Pitch 0.`,
    curve: 'Kurve und Stick-Schwellen werden gemeinsam für die ähnlichste Reaktion gewählt.',
    boost: 'Der Boost am Stick-Rand wird getrennt von der Grundempfindlichkeit berechnet.',
  },

  raw: 'Direkte Mauseingabe (Raw Input)',
  rawOn:
    'Lass diese Option für Spiele mit Raw Input eingeschaltet, auch wenn in Windows die Zeigerbeschleunigung aktiv ist. Die Seite fordert dann Bewegungen ohne Systembeschleunigung an.',
  rawOff:
    'Schalte sie für Spiele mit Systemeingabe aus. Die Windows-Beschleunigung lässt sich nicht automatisch erkennen, und der Zugriff auf die Bewegung hängt vom Browser ab. Miss jeden Modus einzeln.',
  scale: 'Bewegungsmaßstab',
  scaleNote: (factor) =>
    `Aktuelle Korrektur ×${factor}. Gib links die tatsächliche DPI der Maus ein. Drücke die Schaltfläche, bewege die Maus gerade und genau 10 cm nach rechts und drücke die Leertaste. Wiederhole das mit anderer Geschwindigkeit, um eine Beschleunigung zu erkennen.`,
  calibrate: '10 cm messen',
  clearScale: 'Korrektur zurücksetzen',
  chooseMouse: 'Wähle zuerst die Maus und prüfe die DPI',
  swipe: 'Bewege die Maus 10 cm nach rechts und drücke die Leertaste',
  tooShort: 'Zu wenig Bewegung nach rechts. Versuche es noch einmal.',
  measuredScale: (factor) => `Gemessene Korrektur ×${factor}`,
  labels: 'Tastenbezeichnungen',
  labelsAuto: 'Automatisch erkennen',
  labelsNote:
    'Emulatoren wie DS4Windows und Steam Input geben einen PlayStation-Controller als Xbox-Controller aus. Wähle die Bezeichnungen in diesem Fall selbst.',
  claw: (shoulders, triggers) => `${triggers} und ${shoulders} tauschen (Claw-Griff)`,
  clawNote: (fire, aim, change) => `${fire}: schießen, ${aim}: zielen, ${change}: Spiel wechseln.`,
  assist: 'Leichte Zielhilfe',
  assistNote:
    'Am Ziel wird der Stick etwas langsamer. Schalte sie aus, um die reine Stickgeschwindigkeit zu vergleichen.',
  load: {
    title: 'Aus dem Spiel laden',
    how: 'Kopiere diesen Pfad. Klicke auf die Schaltfläche unten, füge den Pfad in das Feld „Dateiname“ ein und drücke Enter. Markiere dann alle Dateien mit Strg+A. Die Seite findet die richtigen.',
    inside: (path: string) =>
      `Die Dateien liegen in diesem Ordner unter ${path}. Öffne diesen Ordner zuerst oder ziehe ihn hierher.`,
    account: 'ID steht für einen Ordner mit einer langen Nummer.',
    documents: 'Nicht da? Windows legt Dokumente manchmal in OneDrive ab.',
    local: 'Die Dateien werden in deinem Browser gelesen und nirgendwohin gesendet.',
    choose: 'Dateien auswählen',
    drop: 'oder Dateien oder den ganzen Ordner hier ablegen',
    which: 'Welche Einstellungen sollen geladen werden?',
    none: 'Keine Einstellungen dieses Spiels gefunden. Prüfe, ob die Dateien aus dem Ordner oben stammen.',
    done: 'Einstellungen geladen',
    check:
      'Einstellungen geladen. Diese ließen sich nicht genau übernehmen, vergleiche sie mit dem Spielmenü:',
  },
  together: 'Von Gamern für Gamer.',
  togetherText:
    'Stimmt ein Wert nicht oder fehlt eine Einstellung? Schreib uns in den Issues, gemeinsam wird es besser.',
  togetherLink: 'In Issues schreiben',
  interval: 'Ein Ziel versetzen',
  onHit: 'Nur bei Treffer',
  aimColor: 'Farbe des Fadenkreuzes',
  rangeNote:
    'Ziele und Blickrichtung bleiben beim Spielwechsel gleich. Nur Empfindlichkeit, Eingabeverarbeitung und Sichtfeld ändern sich.',

  dpiChanged: 'DPI geändert. Wiederhole die Messungen für die neue Geschwindigkeit.',
  noLock: 'Dieser Browser kann die Maus nicht erfassen. Öffne die Seite in Chrome oder Edge.',
  rawUnconfirmed: 'Der Browser hat Raw Input nicht bestätigt. Prüfe den Bewegungsmaßstab.',
  lockFailed:
    'Die Mauserfassung ist nicht verfügbar. Versuche es erneut oder schalte Raw Input in den Einstellungen aus.',
  lockError:
    'Die Maus konnte nicht erfasst werden. Versuche es erneut oder ändere die Eingabeeinstellungen.',
  needPad: 'Verbinde einen Controller mit Standardbelegung und drücke eine Taste',
  title: (from, to) => `${from} → ${to}: Sensitivity-Rechner | Flickport`,

  curves: {
    standard: 'Standard',
    dynamic: 'Dynamisch',
    linear: 'Linear',
    exponential: 'Exponentiell',
    sinusoidal: 'Sinusförmig',
    bf14: 'BF1, BF4',
    bf1: 'BF1',
    bf4: 'BF4',
    bf3: 'BF3',
    bfbc2: 'BFBC2',
    bfbc: 'BFBC',
    bf2042: 'BF2042 Old, BFV',
    classic: 'Klassisch',
    steady: 'Stabil',
    fine: 'Präzise',
    fast: 'Hohe Geschwindigkeit',
    dual: 'Doppelzone',
    classicR6: 'Klassisch',
    updatedR6: 'Aktualisiert',
  },
  helpTitle: 'Was ist das?',
  intervalNote:
    'Wie oft das Ziel von selbst den Platz wechselt. Bei der Treffer-Option wartet es auf deinen Schuss.',
  // One plain explanation for every setting, opened with the question mark next to it.
  help: {
    match:
      'Volle Drehung: Die Maus legt für 360° in beiden Spielen denselben Weg zurück. Gut für Drehungen und schnelle Zielwechsel. Tempo am Fadenkreuz: Kleine Bewegungen wirken auf dem Bildschirm gleich schnell, auch bei unterschiedlichem Sichtfeld. Gut zum Verfolgen von Zielen. Bei gleichem Sichtfeld gibt es keinen Unterschied.',
    vertical:
      'Mausgeschwindigkeit nach oben und unten. In manchen Spielen ist es eine zweite Empfindlichkeit, in anderen ein Multiplikator. Nimm den Wert aus dem Spiel. Nie geändert? Dann lass ihn so.',
    horizontal:
      'Ein eigener Multiplikator für seitliche Drehungen in den Mauseinstellungen von Delta Force. Üblich ist 1. Nimm den Wert aus dem Spiel.',
    sens: 'Wie schnell sich die Kamera dreht. Eine höhere Zahl dreht schneller. Trage dieselbe Zahl ein wie im Spiel.',
    y: 'Dasselbe für den Blick nach oben und unten. Eine höhere Zahl bewegt die Kamera schneller auf und ab.',
    dpi: 'Wie empfindlich die Maus selbst ist. Bei 1600 DPI legt der Zeiger bei gleicher Handbewegung doppelt so viel Weg zurück wie bei 800. Den Wert findest du in der Maussoftware oder beim Hersteller.',
    fov: 'Wie viel du von der Umgebung siehst. Eine höhere Zahl zeigt seitlich mehr, aber alles wirkt kleiner. In den meisten Spielen ändert das die Drehgeschwindigkeit nicht. Nimm den Wert aus dem Spiel.',
    curve:
      'Wie die Kamera auf die Neigung des Sticks reagiert. Linear: halbe Neigung, halbe Geschwindigkeit. Bei anderen Kurven dreht eine leichte Neigung meist langsamer, das erleichtert das Zielen. Wähle dieselbe wie im Spiel.',
    ads: 'Kameratempo beim Blick durchs Visier. Eine höhere Zahl ist schneller. Jede Vergrößerung (1x, 2x, 4x) kann einen eigenen Wert haben. Im Spiel nie geändert? Dann lass es auch hier.',
    focal:
      'Ob ein stärkeres Visier die Kamera passend zur Vergrößerung verlangsamt. Stelle es wie im Spiel ein, getrennt für Maus und Controller. Meist ist es an.',
    zoomAll:
      'Der gemeinsame Multiplikator für alle Visiere: ADS Sensitivity Multiplier in Call of Duty, Zoom Aim Sensitivity in Battlefield. Er wird mit dem Wert jeder Zoomstufe oben multipliziert. Im Spiel nie geändert? Dann lass ihn auch hier so.',
    adsFov:
      'Was du im Visier siehst, wenn du das Sichtfeld änderst. Unabhängig: im Visier immer gleich. Abhängig: Je weiter die normale Sicht, desto weiter auch im Visier. Stelle es wie im Spiel ein.',
    coefficient:
      'Wirkt nur beim Zielen durchs Visier, das normale Tempo bleibt gleich. Es ist nicht der Abstand zum Monitor und nicht seine Größe. Die Zahl wählt die Stelle auf dem Bildschirm, die du mit und ohne Visier mit derselben Handbewegung erreichst: 0 ist die Mitte, höher ist näher am Rand. Eine höhere Zahl macht das Zielen schneller. Unsicher? Behalte den Wert aus dem Spiel, meist 133 oder 1.33, in Battlefield 6 178.',
    unit: 'Ein versteckter Multiplikator in der Einstellungsdatei von Siege. Er vervielfacht die Mausempfindlichkeit: doppelte Zahl, doppeltes Tempo. Hast du die Datei nie geändert, lass 0.02 stehen.',
    accel:
      'Je ruckartiger du die Maus bewegst, desto weiter dreht die Kamera, auch bei gleichem Handweg. So lassen sich Bewegungen schwer einprägen. Für genaues Zielen nimm 0.',
    filtering:
      'Mischt die neue Mausbewegung mit der vorherigen. Die Kamera läuft weicher, aber verzögert. Für schnelle Reaktion nimm 0.',
    smoothing:
      'Entfernt kleines Mauszittern, aber die Kamera hängt der Hand etwas hinterher. Für genaues Zielen schalte es aus.',
    inner:
      'Wie weit du den Stick neigen musst, bis sich die Kamera bewegt. Wandert die Kamera, ohne dass du den Stick berührst? Erhöhe den Wert. Wenn nicht, halte ihn niedrig.',
    outer:
      'Ab welcher Neigung das Spiel den Stick als voll ausgelenkt zählt. Bei 90 kommt das volle Tempo kurz vor dem Rand. Erreicht dein Stick nie das volle Tempo? Senke den Wert.',
    axial:
      'Hilft, die Kamera gerade zu führen. Drückst du den Stick nach oben, ignoriert das Spiel leichtes Abweichen zur Seite, und umgekehrt. Eine höhere Zahl macht gerade Linien leichter und kleine Diagonalen schwerer.',
    ratio:
      'Tempo nach oben und unten im Vergleich zur Seite. 100 % ist gleich, 50 % ist halb so schnell. Nimm den Wert aus dem Spiel.',
    acceleration:
      'Zusätzliches Drehtempo zur Seite bei voll ausgelenktem Stick. 0 % heißt kein Zusatz. Eine höhere Zahl dreht dich schneller um. Leichte Neigungen bleiben gleich. Die genaue Formel des Spiels ist unbekannt, daher ist es nur ungefähr.',
    lookAccel:
      'Bei voll ausgelenktem Stick beginnt die Drehung zur Seite langsamer und steigert sich bis zum vollen Tempo. 0 % gibt sofort volles Tempo. Eine höhere Zahl bedeutet einen langsameren Start.',
    boost:
      'Zusätzliches Tempo zur Seite bei voll ausgelenktem Stick. Damit drehst du dich schnell um. 0 heißt aus.',
    boostY: 'Zusätzliches Tempo nach oben und unten bei voll ausgelenktem Stick. 0 heißt aus.',
    ramp: 'Wie viele Sekunden du den Stick voll auslenken musst, bis der Zusatz ganz wirkt. 0 ist sofort. 0.5 heißt, das Tempo steigt eine halbe Sekunde lang.',
    auto: 'Die Seite wählt Kurve und Totzonen des zweiten Spiels so, dass sich der Stick wie im ersten anfühlt. Änderst du sie von Hand, geht der Abgleich aus. Mit der Schaltfläche holst du ihn zurück.',
    measure:
      'Dreht die Kamera hier anders als im Spiel, miss dort eine volle Drehung und trage sie ein. Die Seite rechnet dann mit deinen Zahlen. Nicht gemessen? Lass es aus.',
    point: 'Die Empfindlichkeit, die bei der Messung im Spiel eingestellt war.',
    path: 'Wie viele Zentimeter die Maus auf dem Tisch zurücklegt, während sich deine Figur einmal ganz dreht. Miss mit einem Lineal.',
    time: 'Wie viele Sekunden eine volle Drehung dauert, wenn du den Stick ganz zur Seite hältst. Einfacher: 5 Drehungen stoppen und durch 5 teilen.',
    second:
      'Noch eine Messung mit höherer Empfindlichkeit. Mit zwei Messungen berechnet die Seite andere Werte genauer.',
  },
  notes: {
    cod: 'Die Multiplikatoren gelten für den ADS-Empfindlichkeitstyp Relative. Mit Legacy stimmen die Visiere nicht überein.',
    uni: 'Die Multiplikatoren beim Zielen gelten mit eingeschaltetem Uniform Soldier Aiming.',
    finals:
      'Stelle Focal Length Sensitivity Scaling hier wie im Spiel ein. Davon hängt ab, wie die Multiplikatoren beim Zielen umgerechnet werden.',
    destiny: 'Schalte Mouse Smoothing in den Spieleinstellungen aus.',
    delta:
      'Die Geschwindigkeit aus der Hüfte hängt vom Sichtfeld und vom Monitordistanz-Koeffizienten ab. Trage beide wie im Spiel ein. Stelle ADS Sensitivity Type auf MDV.',
    arc: 'Die Geschwindigkeit hängt vom Sichtfeld ab. Schalte Mouse Smoothing aus. Die Skala im Menü reicht von 0 bis 100. Wenn es keine Dezimalzahl annimmt, runde den Wert.',
    marathon: 'Das Menü nimmt nur ganze Zahlen an, daher kann ein kleiner Unterschied bleiben.',
    wardogs:
      'Der Regler hat eine Grundgeschwindigkeit, die halbe Zahl ist also nicht das halbe Tempo. Lass Mouse Acceleration auf 0.',
    tarkov:
      'Die Empfindlichkeit beim Zielen ist von der normalen unabhängig und hängt auch vom Visier ab. Stelle sie nach Gefühl ein.',
    bf3: 'Der Faktor stammt aus zwei veröffentlichten Messungen. Die Zahl ist GstInput.MouseSensitivity in der Datei PROF_SAVE_profile. Prüfe eine volle Drehung im Spiel.',
    bf6: 'Zehntel stellst du mit den Pfeiltasten ein. Die Einstellungsdatei speichert diesen Wert multipliziert mit 0,00075.',
    bf: 'Zehntel stellst du mit den Pfeiltasten ein. Die Datei PROF_SAVE_profile speichert diesen Wert multipliziert mit 0,0015.',
    apex: 'Schalte Mouse Acceleration in den Spieleinstellungen aus.',
    fn: 'Gib die X-Empfindlichkeit in Prozent an. Setze Y auf denselben Wert, damit beide Achsen gleich schnell sind.',
    r6: 'MouseSensitivityMultiplierUnit steht in der Datei GameSettings.ini. Der Standardwert ist 0,02.',
    pubg: 'Die Menüskala ist nicht linear, und die Geschwindigkeit hängt vom Sichtfeld der Egoperspektive ab.',
    rust: 'Die Geschwindigkeit hängt vom Sichtfeld ab. Gib deinen Wert für graphics.fov ein.',
  },
}
export default de
