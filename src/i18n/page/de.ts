import type { Page } from './en.ts'
const de: Page = {
  title: 'Sensitivity-Rechner für Maus und Controller: PC, Xbox, PlayStation — Flickport',
  description:
    'Kostenloser Sensitivity-Rechner für Maus, Xbox-Controller und PlayStation DualSense: CS2, VALORANT, Call of Duty: Warzone, Apex, Fortnite, Overwatch 2, Rainbow Six Siege, Battlefield 6. Cm/360°, Reaktionskurven, Totzonen und 3D-Schießstand im Browser.',
  h1: 'Sensitivity-Rechner für Maus und Controller',
  tagline:
    'Übertrage dein Aim von einem Spiel ins andere und teste es sofort auf dem 3D-Schießstand. Maus und Controller.',
  about:
    'Sensitivity-Rechner zwischen Spielen für Maus, Xbox-Controller sowie PlayStation DualSense und DualShock 4, mit 3D-Schießstand.',
  boot: 'Rechner wird geladen…',
  noscript: 'Aktiviere JavaScript, um die Empfindlichkeit zu berechnen.',
  nav: 'Projekt',
  source: 'Code auf GitHub',
  report: 'Problem melden',
  discuss: 'Diskussionen',
  support: 'Auf Tribute unterstützen',
  legal:
    'Inoffizielles Projekt. Namen und Logos der Spiele gehören ihren Rechteinhabern. Deine Daten bleiben in deinem Browser.',
  pairs: 'Beliebte Umrechnungen',
  padPairs: 'Umrechnungen für Xbox- und PlayStation-Controller',
  padNote:
    'Funktioniert mit Xbox-Controllern, DualSense und DualShock 4. Eine Zahl steht nur dort, wo die Stick-Geschwindigkeit beider Spiele bekannt ist.',
  questions: 'Fragen und Antworten',
  faq: [
    [
      'Wie rechne ich die Empfindlichkeit von CS2 auf VALORANT um?',
      'Teile den CS2-Wert durch 3,18. Zum Beispiel entspricht 1,5 in CS2 bei gleicher DPI 0,471 in VALORANT. Der Rechner macht das für jedes Spielepaar und berücksichtigt unterschiedliche DPI und die Schrittweite der Einstellung.',
    ],
    [
      'Was sind cm/360° und eDPI?',
      'Cm/360° ist der Mausweg für eine volle Drehung. Diese Zahl lässt sich zwischen allen Spielen vergleichen. eDPI ist DPI mal Empfindlichkeit. Vergleiche sie nur innerhalb eines Spiels, denn jedes Spiel hat seine eigene Einheit.',
    ],
    [
      'Warum fühlt sich das Zielen bei gleichen cm/360° anders an?',
      'Meist liegt es am Sichtfeld: Bei weitem Winkel bewegt sich das Bild langsamer, obwohl die Drehung gleich ist. Deshalb ändert der Schießstand beim Spielwechsel auch das Sichtfeld.',
    ],
    [
      'Kann ich Controller-Einstellungen auf PlayStation und Xbox übertragen?',
      'Ja. Empfindlichkeit, Reaktionskurven und Totzonen werden für Konsolen und PC umgerechnet. Die Genauigkeit hängt vom Spiel ab, denn Publisher veröffentlichen Drehgeschwindigkeiten selten. Fehlen Daten, weist die Seite darauf hin, und du kannst das Ergebnis mit einer Stoppuhr verfeinern.',
    ],
    [
      'Muss ich die DPI meiner Maus ändern?',
      'Nein. Behalte deine DPI bei und ändere nur die Empfindlichkeit im Spiel. Falls die DPI abweicht, gib sie beim Zielspiel ein, und das Ergebnis wird neu berechnet.',
    ],
  ],
  controller: {
    title: 'Controller-Sensitivity-Rechner für Xbox und PlayStation — Flickport',
    description:
      'Kostenloser Controller-Sensitivity-Rechner für Xbox, DualSense und DualShock 4. Übertrage Einstellungen aus Call of Duty: Warzone, Black Ops 7, Apex, Fortnite, Overwatch 2, Battlefield 6 und Siege samt Reaktionskurven und Totzonen und teste sie in 3D.',
    h1: 'Controller-Sensitivity-Rechner',
    tagline:
      'Übertrage Controller-Empfindlichkeit, Reaktionskurve und Totzonen in ein anderes Spiel auf Xbox, PlayStation oder PC.',
    link: 'Controller-Rechner öffnen',
    back: 'Sensitivity-Rechner für die Maus',
    faq: [
      [
        'Wie rechne ich die Controller-Empfindlichkeit auf Xbox oder PlayStation um?',
        'Öffne den Tab „Controller“, wähle dein aktuelles Spiel, gib dessen Empfindlichkeit ein und wähle das neue Spiel. Das Ergebnis gilt für Xbox, PlayStation und PC. Zum Rechnen musst du keinen Controller anschließen, nur zum Testen auf dem Schießstand.',
      ],
      [
        'Passt dieselbe Empfindlichkeit auf Xbox und PlayStation?',
        'Beginne im selben Spiel mit denselben Zahlen. Die Sticks unterscheiden sich in Position, Widerstand und Abnutzung. Prüfe daher nach einem Controllerwechsel die Totzone: Senke sie, bis sich die Kamera von selbst bewegt, und erhöhe sie dann leicht.',
      ],
      [
        'Wie rechne ich die alte Call-of-Duty-Empfindlichkeit 1–20 in die neue Skala um?',
        'Modern Warfare II und III nutzen eine Skala von 1 bis 20, Warzone sowie Black Ops 6 und 7 einen Multiplikator von 0,10 bis 4,00. Zum Beispiel entspricht 6 auf der alten Skala 1,60 auf der neuen.',
      ],
      [
        'Wie genau ist die Umrechnung für Controller?',
        'Das hängt von den Spielen ab. Für Overwatch 2 ist die Drehgeschwindigkeit gemessen, für Call of Duty und die mittleren Stufen von Apex Legends gibt es öffentliche Messungen. Bei anderen Spielen ist das Ergebnis ein Ausgangspunkt: Stoppe eine volle Drehung im Spiel und trage die Zeit unter „Erweitert“ ein.',
      ],
      [
        'Wie teste ich den Claw-Griff?',
        'Öffne auf dem Schießstand die Controller-Einstellungen und schalte den Tastentausch ein. Dann schießt R1 oder RB, und die Trigger wechseln das Spiel.',
      ],
    ],
  },
}
export default de
