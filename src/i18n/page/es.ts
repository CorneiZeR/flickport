import type { Page } from './en.ts'
const es: Page = {
  title: 'Conversor de sensibilidad de ratón y mando: PC, Xbox, PlayStation — Flickport',
  description:
    'Conversor de sensibilidad gratuito para ratón, mandos de Xbox y DualSense de PlayStation: CS2, VALORANT, Call of Duty: Warzone, Apex, Fortnite, Overwatch 2, Rainbow Six Siege, Battlefield 6. Cm/360°, curvas de respuesta, zonas muertas y campo de tiro 3D.',
  h1: 'Conversor de sensibilidad de ratón y mando',
  tagline:
    'Lleva tu puntería de un juego a otro y pruébala al momento en un campo de tiro 3D. Ratón y mando.',
  about:
    'Conversor de sensibilidad entre juegos para ratón, mandos de Xbox y DualSense y DualShock 4 de PlayStation, con campo de tiro 3D.',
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
  padPairs: 'Conversiones para mandos de Xbox y PlayStation',
  padNote:
    'Funciona con mandos de Xbox, DualSense y DualShock 4. Solo se muestra un número cuando se conoce la velocidad del stick en ambos juegos.',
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
  controller: {
    title: 'Conversor de sensibilidad de mando para Xbox y PlayStation — Flickport',
    description:
      'Conversor gratuito de sensibilidad de mando para Xbox, DualSense y DualShock 4. Convierte los ajustes de Call of Duty: Warzone, Black Ops 7, Apex, Fortnite, Overwatch 2, Battlefield 6 y Siege con curvas de respuesta y zonas muertas, y pruébalos en 3D.',
    h1: 'Conversor de sensibilidad de mando',
    tagline:
      'Lleva la sensibilidad del mando, la curva de respuesta y las zonas muertas a otro juego en Xbox, PlayStation o PC.',
    link: 'Abrir el conversor para mando',
    back: 'Conversor de sensibilidad de ratón',
    faq: [
      [
        '¿Cómo convierto la sensibilidad del mando en Xbox o PlayStation?',
        'Abre la pestaña «Mando», elige el juego al que juegas ahora, introduce su sensibilidad y elige el juego nuevo. El resultado sirve para Xbox, PlayStation y PC. Para calcular no hace falta conectar un mando, solo para probar en el campo de tiro.',
      ],
      [
        '¿Sirve la misma sensibilidad en Xbox y PlayStation?',
        'En el mismo juego, empieza con los mismos números. Los sticks difieren en posición, resistencia y desgaste, así que revisa la zona muerta al cambiar de mando: bájala hasta que la cámara empiece a moverse sola y luego súbela un poco.',
      ],
      [
        '¿Cómo paso la sensibilidad 1–20 antigua de Call of Duty a la nueva escala?',
        'Modern Warfare II y III usan una escala de 1 a 20, mientras que Warzone y Black Ops 6 y 7 usan un multiplicador de 0,10 a 4,00. Por ejemplo, un 6 en la escala antigua equivale a 1,60 en la nueva.',
      ],
      [
        '¿Qué precisión tiene la conversión del mando?',
        'Depende de los juegos. La velocidad de giro está medida en Overwatch 2, y hay mediciones públicas para Call of Duty y los valores medios de Apex Legends. En los demás juegos el resultado es un punto de partida: cronometra un giro completo e introdúcelo en «Avanzado».',
      ],
      [
        '¿Cómo pruebo el agarre claw?',
        'Abre los ajustes del mando en el campo de tiro y activa el intercambio de botones. Se disparará con R1 o RB, y los gatillos cambiarán de juego.',
      ],
    ],
  },
}
export default es
