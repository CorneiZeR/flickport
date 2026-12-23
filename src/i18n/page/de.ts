import type { Page } from './en.ts'
const de: Page = {
  title: 'Sensitivity-Rechner für Maus und Controller zwischen Spielen — Flickport',
  description:
    'Kostenloser Sensitivity-Rechner: Übertrage deine Sens von CS2 auf VALORANT, Apex, Warzone, Fortnite, Overwatch 2, Rainbow Six Siege, Battlefield 6 und zurück. Maus und Controller, cm/360° und 3D-Schießstand direkt im Browser.',
  h1: 'Sensitivity-Rechner für Spiele',
  tagline:
    'Übertrage dein Aim von einem Spiel ins andere und teste es sofort auf dem 3D-Schießstand. Maus und Controller.',
  about: 'Sensitivity-Rechner für Maus und Controller zwischen Spielen mit 3D-Schießstand.',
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
}
export default de
