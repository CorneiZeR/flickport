import type { Ui } from './en'
const and = (names: string[]) => names.join(' y ')
const es: Ui = {
  language: 'Idioma',
  device: 'Dispositivo de entrada',
  mouse: 'Ratón',
  pad: 'Mando',
  soundOn: 'Activar el sonido',
  soundOff: 'Desactivar el sonido',
  games: 'Ajustes de los juegos',
  swap: 'Intercambiar juegos',
  range: 'Campo de tiro',
  canvas: 'Campo de tiro para probar la sensibilidad',
  fps: 'Fotogramas por segundo y tiempo por fotograma',
  whose: 'Qué ajustes controlan la cámara',
  switchSettings: 'Cambiar de ajustes',
  reset: 'Reiniciar el campo de tiro',
  mouseSettings: 'Ajustes del ratón',
  padSettings: 'Ajustes del mando',
  rangeSettings: 'Ajustes del campo de tiro',
  fullscreen: 'Pantalla completa',
  collapse: 'Salir de pantalla completa',
  loading: 'Cargando el campo de tiro',
  storage: '¿Guardar tus ajustes en este navegador?',
  storageText:
    'El sitio puede recordar tus juegos, la sensibilidad y el idioma para la próxima visita. Sin cookies ni rastreo, y no se envía nada.',
  storageYes: 'Guardar',
  storageNo: 'No guardar',
  storageLink: 'Almacenamiento de datos',
  close: 'Cerrar',
  cm: 'cm',
  s: 's',
  ms: 'ms',

  from: 'Juego de origen',
  to: 'Juego de destino',
  resolution: 'Resolución',
  format: 'Relación de aspecto',
  own: 'Otra',
  width: 'Ancho',
  height: 'Alto',
  scaling: 'Escalado',
  stretched: 'Estirado',
  bars: 'Barras negras',
  wholeScreen: 'Pantalla entera',
  noStretch: 'VALORANT llena la pantalla, pero no estira el mundo.',
  pictureNote:
    'Pon lo mismo que en el juego. La resolución solo cambia la nitidez, y la relación de aspecto no cambia la distancia de ratón de un giro completo. Pero una imagen estirada se mueve más rápido en horizontal: un 33 % más con 4:3 en un monitor 16:9. Con barras negras no ocurre. La pantalla completa agranda el campo de tiro sin cambiar su resolución ni su forma.',
  fov: 'Campo de visión en el juego',
  rotation: 'Rotación del stick',
  curve: 'Curva de respuesta',
  sens: 'Sensibilidad',
  profileSens: 'Sensibilidad en el perfil',
  joystickSens: 'Sensibilidad del joystick',
  infantrySens: 'Sensibilidad de infantería',
  lookSens: 'Sensibilidad de la cámara',
  dpi: 'DPI del ratón',
  horizontal: 'Horizontal',
  vertical: 'Vertical',
  cmTurn: 'cm/360°',
  sTurn: 's/360° en la prueba',
  more: 'Avanzado',
  copy: 'Copiar',
  copyFailed: (value) => `Valor para copiar: ${value}`,

  unit: 'Multiplicador de sensibilidad',
  accel: 'Aceleración del ratón',
  filtering: 'Filtrado del ratón',
  smoothing: 'Suavizado del ratón',
  off: 'No',
  on: 'Sí',
  processing:
    'El campo de tiro simula el procesamiento del ratón de forma aproximada. Para obtener resultados repetibles, desactívalo en el juego y aquí.',
  stickMin: 'Mín. del stick derecho',
  stickMax: 'Máx. del stick derecho',
  centerDead: 'Zona muerta central',
  axialDead: 'Zona muerta axial',
  maxInput: 'Umbral de entrada máx.',
  innerDead: 'Zona muerta interior',
  rightDead: 'Zona muerta derecha',
  ratio: 'Relación de puntería vertical',
  stickAccel: 'Aceleración del stick',
  sideAccel: 'Aceleración izq. / der.',
  lookAccel: 'Aceleración de la cámara',
  boost: 'Impulso horizontal',
  boostY: 'Impulso vertical',
  ramp: 'Tiempo de aceleración',
  zoomBoost: 'Impulso horizontal al apuntar',
  zoomBoostY: 'Impulso vertical al apuntar',
  zoomRamp: 'Tiempo de aceleración al apuntar',
  graph: 'Respuesta del stick',
  rightStick: 'Stick derecho',
  response: 'Respuesta',
  graphNote: 'El gráfico muestra la respuesta aproximada antes de la aceleración.',
  fixedNote: 'Este juego usa un modelo de respuesta fijo.',
  autoOn: 'Ajuste automático activado',
  autoOff: 'Ajustar la respuesta automáticamente',

  measure: 'Afinar con mis mediciones',
  measureMouse:
    'Sustituye los ejemplos por la distancia de un giro completo con dos ajustes. Usa una sensibilidad mayor en la segunda medición.',
  measurePad:
    'Sustituye el ejemplo por el tiempo de un giro completo con el stick al máximo, después de la aceleración. Desactiva el impulso mientras mides.',
  sensN: (n) => `Sensibilidad ${n}`,
  pathN: (n) => `Distancia ${n}`,
  turnTime: 'Tiempo de giro',
  turnTime2: 'Tiempo de giro 2',
  second: 'Segunda medición',

  search: 'Buscar juego',
  notFound: 'No se encontró el juego',

  modelFailed: 'No se pudo cargar el modelo. Recarga la página. El conversor sigue disponible.',
  webglFailed:
    'No se pudo iniciar el 3D. Comprueba WebGL 2 y la aceleración por hardware del navegador. El conversor sigue disponible.',
  matchTitle: 'Mantener igual',
  matchTurn: 'Giro completo',
  matchView: 'Velocidad en la mira',
  mouseY: 'Sensibilidad vertical',
  mouseYRatio: 'Multiplicador vertical',
  mouseX: 'Multiplicador horizontal',
  turned: 'Giro desde el último reinicio',
  perTurn: 'por 360°',
  connected: (name) => `${name} conectado`,
  connect: 'Para probar los ajustes, conecta un mando y pulsa cualquiera de sus botones.',
  padReady: 'Mando conectado',
  padWaiting: 'Esperando un mando',
  start: 'Empezar prueba',
  stop: 'Detener',
  finish: 'Terminar',
  resetShort: 'Reiniciar',
  tips: (k) =>
    `${k.fire}: disparar, ${k.aim}: apuntar, ${k.weapon}: arma, ${k.zoom}: aumento, ${k.change}: juego`,
  lmb: 'Clic izq.',
  rmb: 'Clic der.',
  wheel: 'Rueda',
  ads: 'Multiplicador al apuntar',
  adsNone:
    'La fórmula de apuntado de este juego no está publicada. En el campo de tiro, la velocidad en la mira es la misma que sin apuntar.',
  focal: 'Focal Length Sensitivity Scaling',
  zoomAll: 'Todas las miras a la vez',
  adsFov: 'Campo de visión al apuntar',
  independent: 'Independiente',
  affected: 'Afectado',
  noSights: 'En este juego no se apunta con la pistola. Pulsa Q o Y / △ para usar el rifle.',
  adsZoom: 'Sensibilidad del zoom',
  adsScoped: 'Con mira',
  coefficient: 'Coeficiente de distancia del monitor',
  similar: 'Coincidencia del stick',

  warn: {
    stick: 'El máximo del stick debe ser mayor que la zona muerta.',
    path: 'Usa una sensibilidad mayor en la segunda medición. La distancia del ratón debe disminuir.',
    time: 'Usa una sensibilidad mayor en la segunda medición. El tiempo de giro debe disminuir.',
    limits: (min, max, step) =>
      `Rango permitido: de ${min} a ${max}${step ? `, en pasos de ${step}` : ''}.`,
    whole: (min, max) => `Solo números enteros, de ${min} a ${max}.`,
    newScale:
      'Un valor como 1,75 es de la escala nueva de 0,10 a 4,00. Para usarlo, elige Warzone, Black Ops 6, Black Ops 7 o Modern Warfare 4.',
    invalid: 'Revisa los valores. La velocidad debe ser mayor que cero.',
    outside:
      'La velocidad está fuera de la escala del juego de destino. Se muestra el valor más cercano.',
    rounding: (error) => `Diferencia de velocidad horizontal tras el redondeo: ${error}%.`,
    vertical: (error) => `Vertical: ${error}%.`,
    rough: (names) =>
      `El factor de ${and(names)} está menos confirmado que los demás. Comprueba un giro completo en el juego.`,
    siege: (value) =>
      `Para una coincidencia exacta, pon MouseSensitivityMultiplierUnit=${value} en GameSettings.ini.`,
    processed:
      'Se muestra la sensibilidad base. El procesamiento de la entrada puede cambiar el movimiento de la mira.',
    measured: 'Se usan tus mediciones para el DPI y el campo de visión actuales.',
    setRatio: (value) => `Pon Vertical Aim Ratio al ${value}% en el juego de destino.`,
    usedRatio: (value) => `Para el juego de origen se asume un Vertical Aim Ratio del ${value}%.`,
    view: 'Coincide el movimiento de la imagen en la mira. Un giro completo requiere una distancia de ratón distinta en cada juego.',
    noVertical:
      'El juego de destino no tiene un ajuste vertical propio para el ratón, así que arriba y abajo se moverá a la velocidad horizontal.',
    oneAxis:
      'El juego de destino tiene un solo ajuste para ambos ejes. Se da prioridad a la velocidad horizontal.',
    unknown: (names) =>
      `La velocidad del stick no está publicada para ${and(names)}. Es un punto de partida, no una conversión exacta. Cronometra un giro completo e introdúcelo en «Avanzado».`,
    community:
      'Las velocidades del stick de Call of Duty y Apex provienen de mediciones públicas y son aproximadas.',
    extraYaw:
      'Se convierte la velocidad base de Apex. La aceleración predeterminada en el borde del stick (Extra Yaw) añade otros 220°/s en horizontal.',
    alc: (yaw, pitch) =>
      `Más preciso con Advanced Look Controls: Yaw Speed ${yaw}, Pitch Speed ${pitch}, Extra Yaw y Extra Pitch 0.`,
    curve: 'La curva y los umbrales del stick se eligen juntos para lograr la respuesta más parecida.',
    boost: 'El impulso en el borde del stick se simula aparte de la sensibilidad base.',
  },

  raw: 'Entrada directa del ratón (Raw Input)',
  rawOn:
    'Déjala activada para los juegos con entrada directa, aunque en Windows esté activada la mejora de precisión del puntero. El sitio pedirá el movimiento sin la aceleración del sistema.',
  rawOff:
    'Desactívala para los juegos que usan la entrada del sistema. La aceleración de Windows no se puede detectar automáticamente y el acceso al movimiento depende del navegador. Mide cada modo por separado.',
  scale: 'Escala del movimiento',
  scaleNote: (factor) =>
    `Corrección actual ×${factor}. Indica a la izquierda el DPI real del ratón. Pulsa el botón, mueve el ratón en línea recta exactamente 10 cm a la derecha y pulsa Espacio. Repite a otra velocidad para comprobar la aceleración.`,
  calibrate: 'Medir 10 cm',
  clearScale: 'Restablecer corrección',
  chooseMouse: 'Primero elige el ratón y comprueba el DPI',
  swipe: 'Mueve el ratón 10 cm a la derecha y pulsa Espacio',
  tooShort: 'Muy poco movimiento a la derecha. Inténtalo de nuevo.',
  measuredScale: (factor) => `Corrección medida ×${factor}`,
  labels: 'Nombres de los botones',
  labelsAuto: 'Detectar automáticamente',
  labelsNote:
    'Los emuladores como DS4Windows y Steam Input presentan un mando de PlayStation como uno de Xbox. En ese caso, elige los nombres manualmente.',
  claw: (shoulders, triggers) => `Intercambiar ${triggers} y ${shoulders} (agarre claw)`,
  clawNote: (fire, aim, change) => `${fire}: disparar, ${aim}: apuntar, ${change}: cambiar de juego.`,
  assist: 'Asistencia de puntería ligera',
  assistNote:
    'El stick se frena un poco sobre el objetivo. Desactívala para comparar solo la velocidad del stick.',
  load: {
    title: 'Cargar desde el juego',
    how: 'Copia esta ruta. Pulsa el botón de abajo, pega la ruta en el campo «Nombre» y pulsa Intro. Después selecciona todos los archivos con Ctrl+A. El sitio elige los correctos.',
    inside: (path: string) =>
      `Los archivos están en ${path}, dentro de esta carpeta. Abre primero esa carpeta o arrástrala aquí.`,
    account: 'ID es una carpeta con un número largo.',
    documents: '¿No está? Windows puede guardar Documentos dentro de OneDrive.',
    local: 'Los archivos se leen en tu navegador y no se envían a ninguna parte.',
    choose: 'Elegir archivos',
    drop: 'o suelta aquí los archivos o la carpeta entera',
    which: '¿Qué ajustes quieres cargar?',
    none: 'No se encontraron ajustes de este juego. Comprueba que elegiste archivos de la carpeta de arriba.',
    done: 'Ajustes cargados',
    check:
      'Ajustes cargados. Estos no se pudieron trasladar con exactitud, compáralos con el menú del juego:',
  },
  together: 'De jugadores para jugadores.',
  togetherText:
    '¿Ves un valor incorrecto o falta algún ajuste? Escríbenos en Issues y lo mejoraremos juntos.',
  togetherLink: 'Escribir en Issues',
  interval: 'Mover un objetivo',
  onHit: 'Solo al acertar',
  aimColor: 'Color de la mira',
  rangeNote:
    'Los objetivos y la dirección de la vista se mantienen al cambiar de juego. Solo cambian la sensibilidad, el procesamiento de la entrada y el campo de visión.',

  dpiChanged: 'El DPI ha cambiado. Repite las mediciones para la nueva velocidad.',
  noLock: 'Este navegador no puede capturar el ratón. Abre el sitio en Chrome o Edge.',
  rawUnconfirmed: 'El navegador no confirmó la entrada directa. Comprueba la escala del movimiento.',
  lockFailed:
    'La captura del ratón no está disponible. Inténtalo de nuevo o desactiva la entrada directa en los ajustes.',
  lockError: 'No se pudo capturar el ratón. Inténtalo de nuevo o cambia los ajustes de entrada.',
  needPad: 'Conecta un mando con distribución estándar y pulsa uno de sus botones',
  title: (from, to) => `${from} → ${to}: conversor de sensibilidad | Flickport`,

  curves: {
    standard: 'Estándar',
    dynamic: 'Dinámica',
    linear: 'Lineal',
    exponential: 'Exponencial',
    sinusoidal: 'Sinusoidal',
    bf14: 'BF1, BF4',
    bf1: 'BF1',
    bf4: 'BF4',
    bf3: 'BF3',
    bfbc2: 'BFBC2',
    bfbc: 'BFBC',
    bf2042: 'BF2042 Old, BFV',
    classic: 'Clásica',
    steady: 'Estable',
    fine: 'Precisa',
    fast: 'Alta velocidad',
    dual: 'Zona doble',
    classicR6: 'Clásica',
    updatedR6: 'Actualizada',
  },
  helpTitle: '¿Qué es esto?',
  intervalNote:
    'Cada cuánto se mueve el objetivo a otro sitio por sí solo. La opción de acierto significa que espera a tu disparo.',
  // One plain explanation for every setting, opened with the question mark next to it.
  help: {
    match:
      'Giro completo: el ratón recorre la misma distancia para 360° en ambos juegos. Mejor para giros y movimientos rápidos. Velocidad en la mira: los movimientos pequeños se ven igual de rápidos en pantalla aunque el campo de visión sea distinto. Mejor para seguir objetivos. Con el mismo campo de visión no hay diferencia.',
    vertical:
      'Velocidad del ratón hacia arriba y abajo. En unos juegos es una segunda sensibilidad y en otros un multiplicador de la principal. Usa el valor del juego. ¿Nunca lo cambiaste? Déjalo como está.',
    horizontal:
      'Multiplicador propio para girar a los lados en los ajustes de ratón de Delta Force. Suele ser 1. Usa el valor del juego.',
    sens: 'Lo rápido que gira la cámara. Un número mayor gira más rápido. Pon el mismo número que tienes en el juego.',
    y: 'Lo mismo, pero para mirar arriba y abajo. Un número mayor sube y baja la cámara más rápido.',
    dpi: 'Lo sensible que es el propio ratón. Con 1600 DPI el cursor recorre el doble que con 800 con el mismo movimiento de la mano. Míralo en el programa del ratón o en la web del fabricante.',
    fov: 'Cuánto ves a tu alrededor. Un número mayor muestra más a los lados, pero todo parece más pequeño. En la mayoría de los juegos no cambia la velocidad de giro. Pon el valor del juego.',
    curve:
      'Cómo responde la cámara al inclinar el stick. Lineal: media inclinación da media velocidad. Con otras curvas, una inclinación leve suele girar más despacio y es más fácil apuntar. Elige la misma que en el juego.',
    ads: 'Velocidad de la cámara al apuntar con la mira. Un número mayor es más rápido. Cada aumento (1x, 2x, 4x) puede tener su valor. ¿No lo has cambiado en el juego? Tampoco lo toques aquí.',
    focal:
      'Si una mira con más aumento frena la cámara según su zoom. Ponlo como en el juego, por separado para el ratón y el mando. Lo normal es activado.',
    zoomAll:
      'El multiplicador común de todas las miras: ADS Sensitivity Multiplier en Call of Duty, Zoom Aim Sensitivity en Battlefield. Multiplica el valor de cada aumento de arriba. ¿No lo has cambiado en el juego? Déjalo igual aquí.',
    adsFov:
      'Qué se ve por la mira si cambias el campo de visión. Independiente: la mira siempre muestra lo mismo. Afectado: cuanto más amplia es la vista normal, más amplia es la de la mira. Pon lo mismo que en el juego.',
    coefficient:
      'Solo funciona al apuntar con la mira y no cambia la velocidad normal. No es la distancia al monitor ni su tamaño. Elige el punto de la pantalla al que llegas con el mismo movimiento de la mano con y sin mira: 0 es el centro y un número mayor está más cerca del borde. Un número mayor acelera la cámara al apuntar. ¿Dudas? Deja el valor del juego, normalmente 133 o 1.33, y 178 en Battlefield 6.',
    unit: 'Un multiplicador oculto del archivo de ajustes de Siege. Multiplica la sensibilidad del ratón: el doble de número, el doble de velocidad. Si no has tocado el archivo, deja 0.02.',
    accel:
      'Cuanto más brusco mueves el ratón, más lejos va la cámara, aunque la mano recorra lo mismo. Así cuesta memorizar el movimiento. Para apuntar con precisión, pon 0.',
    filtering:
      'Mezcla el movimiento nuevo del ratón con el anterior. La cámara va más suave, pero con retraso. Para una respuesta rápida, pon 0.',
    smoothing:
      'Quita los pequeños temblores del ratón, pero la cámara va algo por detrás de la mano. Para apuntar con precisión, desactívalo.',
    inner:
      'Cuánto hay que inclinar el stick para que la cámara empiece a moverse. ¿Se mueve sola sin tocar el stick? Súbelo. Si no, déjalo bajo.',
    outer:
      'Con qué inclinación el juego considera que el stick está a tope. Con 90, la velocidad máxima llega un poco antes del borde. ¿Tu stick no llega a la velocidad máxima? Bájalo.',
    axial:
      'Ayuda a mover la cámara en línea recta. Si empujas el stick hacia arriba, el juego ignora un leve desvío lateral, y al revés. Un número mayor facilita las líneas rectas y dificulta las diagonales pequeñas.',
    ratio:
      'Velocidad hacia arriba y abajo comparada con la lateral. 100% es igual y 50% es la mitad. Pon el valor del juego.',
    acceleration:
      'Velocidad lateral extra con el stick a tope. 0% es sin extra. Un número mayor te da la vuelta más rápido. No afecta a las inclinaciones leves. La fórmula exacta del juego no se conoce, así que es aproximado.',
    lookAccel:
      'Con el stick a tope, el giro lateral empieza más lento y sube hasta la velocidad máxima. 0% da la velocidad máxima al instante. Un número mayor significa un inicio más lento.',
    boost:
      'Velocidad lateral extra con el stick a tope. Sirve para darse la vuelta rápido. 0 es desactivado.',
    boostY: 'Velocidad extra hacia arriba y abajo con el stick a tope. 0 es desactivado.',
    ramp: 'Cuántos segundos hay que mantener el stick a tope para que el extra llegue al máximo. 0 es al instante. 0.5 significa que la velocidad crece durante medio segundo.',
    auto: 'El sitio elige la curva y las zonas muertas del segundo juego para que el stick se sienta como en el primero. Si las cambias a mano, el ajuste automático se apaga. Pulsa el botón para recuperarlo.',
    measure:
      'Si la cámara gira aquí de otra forma que en el juego, mide un giro completo en el juego y escríbelo. El sitio usará tus números. ¿No has medido? Déjalo desactivado.',
    point: 'La sensibilidad que tenías en el juego durante la medición.',
    path: 'Cuántos centímetros recorrió el ratón en la mesa mientras el personaje daba una vuelta completa. Usa una regla.',
    time: 'Cuántos segundos dura una vuelta completa con el stick a tope hacia un lado. Es más fácil cronometrar 5 vueltas y dividir entre 5.',
    second:
      'Otra medición con una sensibilidad mayor. Con dos, el sitio calcula mejor los demás valores.',
  },
  notes: {
    cod: 'Los multiplicadores se calculan para el tipo de sensibilidad ADS Relative. Con Legacy las miras no coincidirán.',
    uni: 'Los multiplicadores al apuntar se calculan con Uniform Soldier Aiming activado.',
    finals:
      'Pon Focal Length Sensitivity Scaling aquí igual que en el juego. De ello depende la conversión de los multiplicadores al apuntar.',
    destiny: 'Desactiva Mouse Smoothing en los ajustes del juego.',
    delta:
      'La velocidad sin apuntar depende del campo de visión y del coeficiente de distancia del monitor. Usa ambos valores del juego. Pon ADS Sensitivity Type en MDV.',
    arc: 'La velocidad depende del campo de visión. Desactiva Mouse Smoothing. La escala del menú va de 0 a 100. Si no acepta decimales, redondea el valor.',
    marathon: 'El menú solo acepta números enteros, así que puede quedar una pequeña diferencia.',
    wardogs:
      'El control tiene una velocidad base, por lo que la mitad del número no es la mitad de la velocidad. Deja Mouse Acceleration en 0.',
    tarkov:
      'La sensibilidad al apuntar es independiente de la normal y depende también de la mira instalada, así que ajústala a tu gusto.',
    bf3: 'El factor procede de dos mediciones publicadas. El número es GstInput.MouseSensitivity, en el archivo PROF_SAVE_profile. Comprueba un giro completo en el juego.',
    bf6: 'Las décimas se ajustan con las flechas. El archivo de configuración guarda este valor multiplicado por 0,00075.',
    bf: 'Las décimas se ajustan con las flechas. El archivo PROF_SAVE_profile guarda este valor multiplicado por 0,0015.',
    apex: 'Desactiva Mouse Acceleration en los ajustes del juego.',
    fn: 'Indica la sensibilidad X en porcentaje. Pon el mismo valor en Y para tener la misma velocidad en ambos ejes.',
    r6: 'MouseSensitivityMultiplierUnit está en el archivo GameSettings.ini. El valor predeterminado es 0,02.',
    pubg: 'La escala del menú no es lineal y la velocidad depende del campo de visión en primera persona.',
    rust: 'La velocidad depende del campo de visión. Indica tu valor de graphics.fov.',
  },
}
export default es
