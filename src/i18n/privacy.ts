import type { Lang } from './langs'

// Text of the privacy page. Links are written as [text](name), the names are
// resolved in seo.ts. Change `updated` whenever the meaning changes.
export const updated = '2026-12-23'
type Policy = {
  title: string
  description: string
  h1: string
  date: string
  back: string
  languages: string
  sections: [heading: string, ...text: string[]][]
}
export const privacy: Record<Lang, Policy> = {
  en: {
    title: 'Privacy | Flickport',
    description:
      'What Flickport stores in your browser, what GitHub receives as the host, and how to delete it.',
    h1: 'Privacy',
    date: 'Updated',
    back: 'Back to the converter',
    languages: 'Language',
    sections: [
      [
        'In short',
        'Flickport has no accounts, cookies, analytics or ads. The author does not receive any data about you. All calculations run in your browser.',
      ],
      [
        'What is stored in your browser',
        'If you agree, the site keeps your settings (games, sensitivity, DPI, range and sound options) and your language in the browser’s local storage, so they are there on your next visit. They are not sent anywhere.',
        'Your answer to this question is stored too, even if you refuse, so that the site does not ask every time. Nothing is stored before you answer.',
        'The data stays until you delete it. You can [change your decision](storage) at any time: a refusal deletes the saved settings and language. Clearing the site data in your browser deletes everything.',
      ],
      [
        'Controller and mouse',
        'The site reads controller buttons and mouse movement only to run the 3D range. This input is not recorded or sent.',
      ],
      [
        'Game settings files',
        'If you load a settings file of a game, it is read in your browser on your device. The file is not sent or stored. Only the settings taken from it are kept, under the same rules as the ones you type in.',
      ],
      [
        'Hosting on GitHub',
        'The site is hosted on GitHub Pages. To deliver a page, GitHub receives your IP address and ordinary request data, such as the page address and browser type. The page address can include the games you picked. GitHub [logs visitors’ IP addresses for security purposes](pages). The author has no access to these logs. See the [GitHub Privacy Statement](github).',
      ],
      [
        'Links to other sites',
        'GitHub and Tribute open only when you follow a link. Their own privacy rules apply there.',
      ],
      [
        'Questions',
        'Write in [GitHub Issues](issues). Messages there are public, so please do not include personal data. For data held by GitHub, contact GitHub.',
      ],
    ],
  },
  ru: {
    title: 'Конфиденциальность | Flickport',
    description:
      'Что Flickport хранит в вашем браузере, какие данные получает GitHub как хостинг и как всё удалить.',
    h1: 'Конфиденциальность',
    date: 'Обновлено',
    back: 'Вернуться к конвертеру',
    languages: 'Язык',
    sections: [
      [
        'Коротко',
        'Во Flickport нет аккаунтов, куки, аналитики и рекламы. Автор не получает никаких данных о вас. Все расчёты выполняются в вашем браузере.',
      ],
      [
        'Что хранится в браузере',
        'Если вы согласны, сайт сохраняет в локальном хранилище браузера настройки (игры, чувствительность, DPI, параметры полигона и звука) и язык, чтобы они остались до следующего визита. Эти данные никуда не отправляются.',
        'Ваш ответ на вопрос о хранении тоже сохраняется, даже если это отказ, чтобы сайт не спрашивал каждый раз. До ответа ничего не записывается.',
        'Данные хранятся, пока вы их не удалите. Вы можете в любой момент [изменить решение](storage): при отказе сохранённые настройки и язык удаляются. Если очистить данные сайта в браузере, удалится всё.',
      ],
      [
        'Геймпад и мышь',
        'Сайт считывает кнопки геймпада и движения мыши только для работы 3D-полигона. Эти данные не записываются и не отправляются.',
      ],
      [
        'Файлы настроек игр',
        'Если вы загружаете файл настроек игры, он читается в браузере на вашем устройстве. Сам файл не отправляется и не сохраняется. Остаются только взятые из него настройки, по тем же правилам, что и введённые вручную.',
      ],
      [
        'Хостинг на GitHub',
        'Сайт размещён на GitHub Pages. Чтобы отдать страницу, GitHub получает ваш IP-адрес и обычные данные запроса, например адрес страницы и тип браузера. В адресе страницы могут быть выбранные вами игры. GitHub [записывает IP-адреса посетителей в целях безопасности](pages). У автора нет доступа к этим записям. Подробнее в [заявлении GitHub о конфиденциальности](github).',
      ],
      [
        'Ссылки на другие сайты',
        'GitHub и Tribute открываются, только если вы перейдёте по ссылке. Там действуют их собственные правила.',
      ],
      [
        'Вопросы',
        'Пишите в [GitHub Issues](issues). Сообщения там публичные, поэтому не указывайте личные данные. По данным, которые хранит GitHub, обращайтесь в GitHub.',
      ],
    ],
  },
  es: {
    title: 'Privacidad | Flickport',
    description:
      'Qué guarda Flickport en tu navegador, qué recibe GitHub como alojamiento y cómo borrarlo.',
    h1: 'Privacidad',
    date: 'Actualizado',
    back: 'Volver al conversor',
    languages: 'Idioma',
    sections: [
      [
        'En resumen',
        'Flickport no tiene cuentas, cookies, analítica ni anuncios. El autor no recibe ningún dato sobre ti. Todos los cálculos se hacen en tu navegador.',
      ],
      [
        'Qué se guarda en tu navegador',
        'Si aceptas, el sitio guarda tus ajustes (juegos, sensibilidad, DPI, opciones del campo de tiro y del sonido) y tu idioma en el almacenamiento local del navegador para la próxima visita. No se envían a ninguna parte.',
        'También se guarda tu respuesta a esta pregunta, aunque la rechaces, para no preguntarte cada vez. No se guarda nada antes de que respondas.',
        'Los datos permanecen hasta que los borres. Puedes [cambiar tu decisión](storage) en cualquier momento: si la rechazas, se borran los ajustes y el idioma guardados. Si borras los datos del sitio en el navegador, se elimina todo.',
      ],
      [
        'Mando y ratón',
        'El sitio lee los botones del mando y el movimiento del ratón solo para el campo de tiro 3D. Estos datos no se graban ni se envían.',
      ],
      [
        'Archivos de ajustes de los juegos',
        'Si cargas un archivo de ajustes de un juego, se lee en el navegador de tu dispositivo. El archivo no se envía ni se guarda. Solo quedan los ajustes tomados de él, con las mismas reglas que los que escribes a mano.',
      ],
      [
        'Alojamiento en GitHub',
        'El sitio está alojado en GitHub Pages. Para entregar una página, GitHub recibe tu dirección IP y datos habituales de la solicitud, como la dirección de la página y el tipo de navegador. La dirección puede incluir los juegos que elegiste. GitHub [registra las direcciones IP de los visitantes por seguridad](pages). El autor no tiene acceso a esos registros. Consulta la [declaración de privacidad de GitHub](github).',
      ],
      [
        'Enlaces a otros sitios',
        'GitHub y Tribute solo se abren si sigues un enlace. Allí se aplican sus propias normas de privacidad.',
      ],
      [
        'Preguntas',
        'Escribe en [GitHub Issues](issues). Los mensajes son públicos, así que no incluyas datos personales. Para los datos que conserva GitHub, contacta con GitHub.',
      ],
    ],
  },
  de: {
    title: 'Datenschutz | Flickport',
    description:
      'Was Flickport in deinem Browser speichert, was GitHub als Hoster erhält und wie du alles löschst.',
    h1: 'Datenschutz',
    date: 'Aktualisiert',
    back: 'Zurück zum Rechner',
    languages: 'Sprache',
    sections: [
      [
        'Kurz gesagt',
        'Flickport hat keine Konten, keine Cookies, keine Analyse und keine Werbung. Der Autor erhält keine Daten über dich. Alle Berechnungen laufen in deinem Browser.',
      ],
      [
        'Was in deinem Browser gespeichert wird',
        'Wenn du zustimmst, speichert die Seite deine Einstellungen (Spiele, Empfindlichkeit, DPI, Optionen für Schießstand und Ton) und deine Sprache im lokalen Speicher des Browsers für den nächsten Besuch. Sie werden nirgendwohin gesendet.',
        'Auch deine Antwort auf diese Frage wird gespeichert, selbst bei einer Ablehnung, damit die Seite nicht jedes Mal fragt. Vor deiner Antwort wird nichts gespeichert.',
        'Die Daten bleiben, bis du sie löschst. Du kannst [deine Entscheidung](storage) jederzeit ändern: Bei einer Ablehnung werden die gespeicherten Einstellungen und die Sprache gelöscht. Wenn du die Websitedaten im Browser löschst, wird alles entfernt.',
      ],
      [
        'Controller und Maus',
        'Die Seite liest Controllertasten und Mausbewegungen nur für den 3D-Schießstand. Diese Eingaben werden weder aufgezeichnet noch gesendet.',
      ],
      [
        'Einstellungsdateien der Spiele',
        'Wenn du eine Einstellungsdatei eines Spiels lädst, wird sie im Browser auf deinem Gerät gelesen. Die Datei wird weder gesendet noch gespeichert. Nur die daraus übernommenen Einstellungen bleiben, nach denselben Regeln wie von Hand eingegebene.',
      ],
      [
        'Hosting bei GitHub',
        'Die Seite liegt auf GitHub Pages. Um eine Seite auszuliefern, erhält GitHub deine IP-Adresse und übliche Anfragedaten wie die Seitenadresse und den Browsertyp. Die Seitenadresse kann die gewählten Spiele enthalten. GitHub [protokolliert die IP-Adressen der Besucher aus Sicherheitsgründen](pages). Der Autor hat keinen Zugriff auf diese Protokolle. Mehr dazu in der [Datenschutzerklärung von GitHub](github).',
      ],
      [
        'Links zu anderen Seiten',
        'GitHub und Tribute öffnen sich nur, wenn du einem Link folgst. Dort gelten deren eigene Datenschutzregeln.',
      ],
      [
        'Fragen',
        'Schreib in [GitHub Issues](issues). Nachrichten dort sind öffentlich, gib also bitte keine persönlichen Daten an. Bei Daten, die GitHub speichert, wende dich an GitHub.',
      ],
    ],
  },
  fr: {
    title: 'Confidentialité | Flickport',
    description:
      'Ce que Flickport enregistre dans votre navigateur, ce que GitHub reçoit comme hébergeur et comment tout supprimer.',
    h1: 'Confidentialité',
    date: 'Mis à jour',
    back: 'Retour au convertisseur',
    languages: 'Langue',
    sections: [
      [
        'En bref',
        'Flickport n’a ni comptes, ni cookies, ni outils d’analyse, ni publicité. L’auteur ne reçoit aucune donnée sur vous. Tous les calculs se font dans votre navigateur.',
      ],
      [
        'Ce qui est enregistré dans votre navigateur',
        'Si vous acceptez, le site conserve vos réglages (jeux, sensibilité, DPI, options du stand de tir et du son) et votre langue dans le stockage local du navigateur pour la prochaine visite. Rien n’est envoyé.',
        'Votre réponse à cette question est aussi enregistrée, même en cas de refus, pour ne pas la reposer à chaque visite. Rien n’est enregistré avant votre réponse.',
        'Les données restent jusqu’à ce que vous les supprimiez. Vous pouvez [changer d’avis](storage) à tout moment : un refus supprime les réglages et la langue enregistrés. Effacer les données du site dans le navigateur supprime tout.',
      ],
      [
        'Manette et souris',
        'Le site lit les boutons de la manette et les mouvements de la souris uniquement pour le stand de tir 3D. Ces données ne sont ni enregistrées ni envoyées.',
      ],
      [
        'Fichiers de réglages des jeux',
        'Si vous chargez un fichier de réglages d’un jeu, il est lu dans le navigateur de votre appareil. Le fichier n’est ni envoyé ni enregistré. Seuls les réglages qui en sont tirés sont conservés, selon les mêmes règles que ceux saisis à la main.',
      ],
      [
        'Hébergement sur GitHub',
        'Le site est hébergé sur GitHub Pages. Pour fournir une page, GitHub reçoit votre adresse IP et des données de requête habituelles, comme l’adresse de la page et le type de navigateur. L’adresse peut contenir les jeux choisis. GitHub [journalise les adresses IP des visiteurs pour des raisons de sécurité](pages). L’auteur n’a pas accès à ces journaux. Voir la [déclaration de confidentialité de GitHub](github).',
      ],
      [
        'Liens vers d’autres sites',
        'GitHub et Tribute ne s’ouvrent que si vous suivez un lien. Leurs propres règles de confidentialité s’y appliquent.',
      ],
      [
        'Questions',
        'Écrivez dans [GitHub Issues](issues). Les messages y sont publics : n’indiquez pas de données personnelles. Pour les données conservées par GitHub, contactez GitHub.',
      ],
    ],
  },
  zh: {
    title: '隐私说明 | Flickport',
    description: 'Flickport 在你的浏览器中保存什么、GitHub 作为托管方会收到什么，以及如何删除。',
    h1: '隐私说明',
    date: '更新日期',
    back: '返回转换器',
    languages: '语言',
    sections: [
      [
        '概要',
        'Flickport 没有账号、Cookie、统计分析或广告。作者不会收到任何关于你的数据。所有计算都在你的浏览器中完成。',
      ],
      [
        '浏览器中保存的内容',
        '如果你同意，本站会把设置（游戏、灵敏度、DPI、靶场和声音选项）和语言保存在浏览器的本地存储中，方便下次访问。这些数据不会发送到任何地方。',
        '你对这个问题的回答也会保存，即使是拒绝，这样就不会每次都询问。在你回答之前不会保存任何内容。',
        '数据会一直保留，直到你将其删除。你可以随时[更改决定](storage)：拒绝后，已保存的设置和语言会被删除。在浏览器中清除本站数据会删除全部内容。',
      ],
      ['手柄和鼠标', '本站读取手柄按键和鼠标移动仅用于 3D 靶场，不会记录或发送。'],
      [
        '游戏设置文件',
        '如果你读取游戏的设置文件，它只会在你设备上的浏览器中读取。文件本身不会被发送或保存，只保留从中取得的设置，规则与手动输入的设置相同。',
      ],
      [
        'GitHub 托管',
        '本站托管在 GitHub Pages 上。为了提供页面，GitHub 会收到你的 IP 地址和常规请求数据，例如页面地址和浏览器类型。页面地址中可能包含你选择的游戏。GitHub [出于安全目的记录访问者的 IP 地址](pages)。作者无法访问这些记录。详见 [GitHub 隐私声明](github)。',
      ],
      ['其他网站的链接', '只有在你点击链接时才会打开 GitHub 和 Tribute，届时适用它们各自的隐私规则。'],
      [
        '问题',
        '请在 [GitHub Issues](issues) 中留言。那里的内容是公开的，请不要填写个人信息。关于 GitHub 保存的数据，请联系 GitHub。',
      ],
    ],
  },
}
