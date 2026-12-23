import type { Page } from './en.ts'
const es: Page = {
  title: 'Conversor de sensibilidad de ratón y mando entre juegos — Flickport',
  description:
    'Calculadora de sensibilidad gratuita: pasa tu sens de CS2 a VALORANT, Apex, Warzone, Fortnite, Overwatch 2, Rainbow Six Siege, Battlefield 6 y viceversa. Ratón y mando, cm/360° y campo de tiro 3D en el navegador.',
  h1: 'Conversor de sensibilidad entre juegos',
  tagline:
    'Lleva tu puntería de un juego a otro y pruébala al momento en un campo de tiro 3D. Ratón y mando.',
  about: 'Conversor de sensibilidad de ratón y mando entre juegos con campo de tiro 3D.',
  boot: 'Cargando la calculadora…',
  noscript: 'Activa JavaScript para calcular la sensibilidad.',
  nav: 'Proyecto',
  source: 'Código en GitHub',
  report: 'Informar de un problema',
  discuss: 'Debates',
  support: 'Apoyar en Tribute',
  legal:
    'Proyecto no oficial. Los nombres y logotipos de los juegos pertenecen a sus propietarios. Tus datos se guardan solo en tu navegador.',
  pairs: 'Conversiones populares',
  questions: 'Preguntas y respuestas',
  faq: [
    [
      '¿Cómo paso la sensibilidad de CS2 a VALORANT?',
      'Divide el valor de CS2 entre 3,18. Por ejemplo, 1,5 en CS2 equivale a 0,471 en VALORANT con el mismo DPI. El conversor hace lo mismo con cualquier par de juegos y tiene en cuenta el DPI y el paso del ajuste.',
    ],
    [
      '¿Qué son los cm/360° y el eDPI?',
      'Los cm/360° son la distancia que recorre el ratón en un giro completo. Este número se puede comparar entre juegos. El eDPI es el DPI multiplicado por la sensibilidad. Solo sirve para comparar dentro de un mismo juego, porque cada juego usa su propia unidad.',
    ],
    [
      '¿Por qué la mira se siente distinta con los mismos cm/360°?',
      'Casi siempre por el campo de visión: con un ángulo amplio la imagen se mueve más despacio, aunque el giro sea el mismo. Por eso el campo de tiro también cambia el campo de visión al cambiar de juego.',
    ],
    [
      '¿Puedo convertir los ajustes del mando en PlayStation y Xbox?',
      'Sí. Se convierten la sensibilidad, las curvas de respuesta y las zonas muertas para consolas y PC. La precisión depende del juego, porque las editoras rara vez publican la velocidad de giro. Si no hay datos, el sitio lo indica y permite afinar el resultado con un cronómetro.',
    ],
    [
      '¿Tengo que cambiar el DPI del ratón?',
      'No. Mantén tu DPI y cambia solo la sensibilidad del juego. Si el DPI es distinto, indícalo en el juego de destino y el resultado se actualizará.',
    ],
  ],
}
export default es
