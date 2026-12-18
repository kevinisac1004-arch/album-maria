/**
 * ============================================================================
 * ÁLBUM LITERARIO DE ANÁLISIS NARRATIVO: MARÍA (JORGE ISAACS)
 * Fuente única de verdad (js/data/bookData.js)
 * ============================================================================
 */

// Ilustraciones SVG románticas de respaldo (se reemplazan automáticamente si guardas
// las imágenes reales en ./assets/images/ con los nombres indicados en cada página)
const FALLBACK_ARTWORKS = {
  emblem: `
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="50" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.7"/>
      <circle cx="60" cy="60" r="38" stroke="currentColor" stroke-width="1.2"/>
      <path d="M60 28 C72 40 76 54 60 72 C44 54 48 40 60 28 Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.4"/>
      <path d="M40 60 C52 50 68 50 80 60 C68 70 52 70 40 60 Z" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="60" cy="60" r="4.5" fill="currentColor"/>
    </svg>
  `,
  hacienda: `
    <svg viewBox="0 0 640 320" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="skyH" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#dfe8e2"/><stop offset="60%" stop-color="#f8e8c8"/><stop offset="100%" stop-color="#f1d7b6"/>
        </linearGradient>
      </defs>
      <rect width="640" height="320" fill="url(#skyH)"/>
      <path d="M0 190 Q160 110 340 165 T640 140 L640 320 L0 320 Z" fill="#89a28d" opacity="0.65"/>
      <path d="M0 235 Q200 195 420 225 T640 210 L640 320 L0 320 Z" fill="#6b8563"/>
      <rect x="180" y="160" width="280" height="82" fill="#f7efe0" stroke="#9e8268" stroke-width="2"/>
      <polygon points="160,162 320,108 480,162" fill="#a8563c"/>
      <rect x="298" y="192" width="44" height="50" fill="#6d432e"/>
      <rect x="210" y="185" width="32" height="34" fill="#7c4e36"/>
      <rect x="398" y="185" width="32" height="34" fill="#7c4e36"/>
      <circle cx="115" cy="260" r="14" fill="#a63d4f"/><circle cx="145" cy="272" r="11" fill="#d97b8a"/>
      <circle cx="515" cy="262" r="13" fill="#a63d4f"/><circle cx="485" cy="275" r="10" fill="#e0929f"/>
    </svg>
  `,
  autor: `
    <svg viewBox="0 0 360 400" xmlns="http://www.w3.org/2000/svg">
      <rect width="360" height="400" fill="#f2e6d3"/>
      <ellipse cx="180" cy="185" rx="120" ry="145" fill="#e5d4ba" opacity="0.6"/>
      <circle cx="180" cy="135" r="52" fill="#d5b698"/>
      <path d="M132 128 C132 80 228 80 228 128 C215 102 145 102 132 128 Z" fill="#3a2b24"/>
      <path d="M148 158 C160 196 200 196 212 158 C202 182 158 182 148 158 Z" fill="#3a2b24"/>
      <path d="M92 340 C102 245 140 218 180 218 C220 218 258 245 268 340 Z" fill="#4f4037"/>
      <polygon points="180,222 166,272 180,290 194,272" fill="#2a221d"/>
      <text x="180" y="374" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="#5d4a41">Jorge Isaacs (1837–1895)</text>
    </svg>
  `,
  valle: `
    <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
      <linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c9d8d5"/><stop offset="55%" stop-color="#f3dfc0"/><stop offset="100%" stop-color="#d7e0b6"/>
      </linearGradient>
      <rect width="640" height="300" fill="url(#vSky)"/>
      <path d="M0 150 Q120 65 260 125 T520 95 L640 130 L640 300 L0 300 Z" fill="#7c9684"/>
      <path d="M0 205 Q190 155 380 195 T640 175 L640 300 L0 300 Z" fill="#5e7d58"/>
      <path d="M290 165 C250 210 340 235 280 300 L355 300 C400 235 315 205 330 165 Z" fill="#9fb9bd"/>
      <line x1="540" y1="90" x2="540" y2="250" stroke="#5a4532" stroke-width="6"/>
      <path d="M540 92 Q500 72 485 100 M540 92 Q575 72 595 102 M540 92 Q540 55 565 65" stroke="#3c5a3b" stroke-width="5" fill="none"/>
    </svg>
  `,
  manuscritos: `
    <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="640" height="300" fill="#f3e7d4"/>
      <rect x="0" y="210" width="640" height="90" fill="#b9926b"/>
      <rect x="90" y="135" width="165" height="36" rx="4" fill="#82303c"/>
      <rect x="102" y="171" width="165" height="34" rx="4" fill="#325949"/>
      <rect x="92" y="205" width="175" height="34" rx="4" fill="#6b442a"/>
      <rect x="305" y="155" width="160" height="95" rx="6" fill="#fbf4e2" stroke="#c3a47a" stroke-width="2"/>
      <line x1="330" y1="185" x2="438" y2="185" stroke="#b59c7c" stroke-width="2"/>
      <line x1="330" y1="205" x2="420" y2="205" stroke="#b59c7c" stroke-width="2"/>
      <circle cx="525" cy="185" r="24" fill="#9e2f42"/><circle cx="560" cy="215" r="20" fill="#b9485b"/>
    </svg>
  `,
  jardin: `
    <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="640" height="300" fill="#efe6d6"/>
      <path d="M120 265 L120 135 A100 100 0 0 1 320 135 L320 265" fill="none" stroke="#a6957e" stroke-width="24"/>
      <rect x="155" y="195" width="145" height="44" rx="5" fill="#7c563a"/>
      <rect x="200" y="185" width="52" height="16" rx="2" fill="#fbf4e2" stroke="#8c3543" stroke-width="2"/>
      <circle cx="128" cy="120" r="14" fill="#9f3245"/><circle cx="170" cy="72" r="15" fill="#d47282"/>
      <circle cx="250" cy="65" r="14" fill="#9f3245"/><circle cx="312" cy="112" r="15" fill="#d47282"/>
      <path d="M360 220 Q470 160 640 190 L640 300 L340 300 Z" fill="#6b8563"/>
    </svg>
  `,
  efrainMaria: `
    <svg viewBox="0 0 640 320" xmlns="http://www.w3.org/2000/svg">
      <rect width="640" height="320" fill="#efe4d2"/>
      <path d="M0 190 Q150 120 300 175 L300 320 L0 320 Z" fill="#7d987b"/>
      <rect x="340" y="30" width="300" height="290" fill="#e6d3b8"/>
      <rect x="340" y="30" width="22" height="290" fill="#f8f1e4"/>
      <circle cx="255" cy="135" r="24" fill="#e2bfa5"/>
      <path d="M225 280 C228 195 240 170 255 170 C272 170 286 195 292 280 Z" fill="#faf2e4" stroke="#cab79c"/>
      <circle cx="322" cy="122" r="25" fill="#dfbaa0"/>
      <path d="M292 280 C295 182 308 158 324 158 C342 158 356 182 360 280 Z" fill="#2c3540"/>
      <circle cx="120" cy="245" r="16" fill="#982f42"/><circle cx="155" cy="265" r="14" fill="#c96577"/>
    </svg>
  `,
  simbolos: `
    <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
      <linearGradient id="sSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f2dec0"/><stop offset="100%" stop-color="#d8dfd0"/>
      </linearGradient>
      <rect width="640" height="300" fill="url(#sSky)"/>
      <path d="M0 190 Q180 120 380 175 T640 145 L640 300 L0 300 Z" fill="#7c9278"/>
      <rect x="0" y="218" width="640" height="82" fill="#c7b59a"/>
      <rect x="345" y="196" width="145" height="58" rx="4" fill="#fbf3e2" stroke="#a68a64" stroke-width="2"/>
      <line x1="345" y1="225" x2="490" y2="225" stroke="#8c2d3e" stroke-width="6"/>
      <circle cx="420" cy="225" r="10" fill="#8c2d3e"/>
      <path d="M402 95 Q422 72 440 94 Q455 78 474 96 Q448 104 438 112 Q424 102 402 95 Z" fill="#24201f"/>
      <circle cx="135" cy="212" r="28" fill="#8e283b"/><circle cx="185" cy="235" r="22" fill="#c55e70"/>
    </svg>
  `,
  mensaje: `
    <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
      <linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#d99d79"/><stop offset="55%" stop-color="#f3d6a7"/><stop offset="100%" stop-color="#9cb096"/>
      </linearGradient>
      <rect width="640" height="300" fill="url(#mSky)"/>
      <path d="M0 195 Q210 120 420 178 T640 155 L640 300 L0 300 Z" fill="#5e725c"/>
      <path d="M472 135 L472 195 M452 155 L492 155" stroke="#4a382b" stroke-width="6" stroke-linecap="round"/>
      <path d="M380 78 Q398 58 414 78 Q428 62 444 80 Q422 86 412 94 Q400 84 380 78 Z" fill="#221e1d"/>
      <rect x="135" y="196" width="155" height="62" rx="5" fill="#fbf3e2" stroke="#9e805c" stroke-width="2"/>
      <circle cx="212" cy="226" r="12" fill="#8e283b"/>
    </svg>
  `
};

export const BOOK_CONFIG = {
  title: "Álbum Literario — María (Jorge Isaacs)",
  subtitle: "Análisis Narrativo del Romanticismo Hispanoamericano",
  author: "María Santos Coronel Carrasco",
  edition: "CEBA «José María Arguedas» · 2026",
  defaultTheme: "ivory",

  audio: {
    pageFlipUrl: "./assets/audio/page-flip.mp3",
    bookOpenUrl: "./assets/audio/book-open.mp3",
    ambientUrl: "./assets/audio/ambient.wav"
  },

  fallbackArtworks: FALLBACK_ARTWORKS,

  // 14 caras = 7 hojas físicas doble cara (12 páginas del álbum + Galería + Contraportada)
  pages: [
    // PÁGINA 1 — PORTADA
    {
      id: "portada",
      type: "album-cover",
      tocTitle: "Portada · María",
      tocSubtitle: "CEBA «José María Arguedas»",
      institution: "CEBA «JOSÉ MARÍA ARGUEDAS»",
      modality: "Forma de atención: Semipresencial - Referencial | Área: Comunicación",
      badge: "ÁLBUM LITERARIO DE ANÁLISIS NARRATIVO",
      title: "MARÍA",
      authorWork: "de Jorge Isaacs",
      imageSrc: "./assets/images/01-hacienda.jpg",
      fallbackKey: "hacienda",
      caption: "Hacienda El Paraíso, escenario del amor romántico en el Valle del Cauca.",
      meta: [
        { label: "Estudiante", value: "María Santos Coronel Carrasco" },
        { label: "Profesora", value: "Rosmeri" },
        { label: "Área", value: "Comunicación" },
        { label: "Institución", value: "CEBA «José María Arguedas» (Semipresencial - Referencial)" }
      ],
      footerPlace: "LIMA – PERÚ · 2026",
      ctaLabel: "Abrir el álbum →"
    },

    // PÁGINA 2 — PRESENTACIÓN E ÍNDICE GENERAL
    {
      id: "presentacion-indice",
      type: "album-intro",
      tocTitle: "I. Presentación e Índice",
      tocSubtitle: "Propósito y tabla de secciones",
      headerLeft: "Presentación e Índice",
      kicker: "I. Apertura del Álbum",
      title: "Presentación e Índice General",
      presentation: "El presente álbum literario tiene como propósito analizar de manera ordenada, clara y reflexiva la novela María, obra cumbre del escritor colombiano Jorge Isaacs y uno de los textos más representativos del Romanticismo hispanoamericano. A través de sus capítulos se recorre la vida del autor, el contexto de su producción, el estudio de sus personajes, el argumento, los temas, el mensaje y una apreciación crítica personal, acompañados de ilustraciones y anexos que facilitan la comprensión lectora y valoran la riqueza estética de esta historia.",
      table: {
        headers: ["Hoja", "Sección del Álbum", "Contenido principal"],
        rows: [
          { gotoPage: 2, cells: ["03", "1. Autor", "Identidad literaria de Jorge Isaacs y su lugar en el Romanticismo."] },
          { gotoPage: 3, cells: ["04", "2. Biografía", "Orígenes en el Valle del Cauca, trayectoria y cronología vital."] },
          { gotoPage: 4, cells: ["05", "3. Producción Literaria", "Poesía, novela, escritos políticos y trascendencia de María."] },
          { gotoPage: 5, cells: ["06", "4. Género Literario", "Género, especie, corriente, narrador, estructura y estilo."] },
          { gotoPage: 6, cells: ["07", "5. Personajes", "Personajes principales y secundarios (incluyendo a Salomón y Mayo)."] },
          { gotoPage: 7, cells: ["08", "6. Argumento", "Síntesis narrativa estructurada en inicio, nudo y desenlace."] },
          { gotoPage: 8, cells: ["09", "7. Tema", "Tema central y subtemas románticos y costumbristas."] },
          { gotoPage: 9, cells: ["10", "8. Mensaje", "Enseñanzas humanas y valores éticos que transmite la novela."] },
          { gotoPage: 10, cells: ["11", "9. Apreciación Crítica", "Valoración personal, reflexiva y actual sobre la lectura."] },
          { gotoPage: 11, cells: ["12", "10. Anexos y Bibliografía", "Símbolos clave, glosario de la obra y fuentes consultadas."] }
        ]
      }
    },

    // PÁGINA 3 — 1. AUTOR
    {
      id: "autor",
      type: "album-section",
      tocTitle: "1. Autor: Jorge Isaacs",
      tocSubtitle: "Identidad literaria y Romanticismo",
      headerLeft: "1. Autor",
      kicker: "Sección 01 · Identidad Literaria",
      title: "1. Autor: Jorge Isaacs",
      dropcap: true,
      imageSrc: "./assets/images/03-jorge-isaacs.jpg",
      fallbackKey: "autor",
      mediaStyle: "portrait",
      caption: "Jorge Isaacs Ferrer (1837–1895), máximo exponente de la novela romántica hispanoamericana.",
      paragraphsAfter: [
        "Jorge Ricardo Isaacs Ferrer fue un escritor, poeta, periodista, educador y político colombiano del siglo XIX. Aunque cultivó la poesía y el ensayo histórico, su nombre quedó inscrito de manera definitiva en la literatura universal gracias a su única novela, María (1867), considerada la obra maestra del Romanticismo sentimental en América Latina.",
        "Su escritura se distingue por unir la delicadeza lírica con una observación minuciosa de la naturaleza y las costumbres del Valle del Cauca. En sus páginas, el paisaje no es un simple adorno, sino un espejo emocional que acompaña las alegrías, los presentimientos y el duelo de los protagonistas."
      ]
    },

    // PÁGINA 4 — 2. BIOGRAFÍA
    {
      id: "biografia",
      type: "album-section",
      tocTitle: "2. Biografía",
      tocSubtitle: "Valle del Cauca y cronología vital",
      headerLeft: "2. Biografía",
      kicker: "Sección 02 · Trayectoria Vital",
      title: "2. Biografía",
      paragraphsBefore: [
        "Jorge Isaacs nació en Santiago de Cali el 1 de abril de 1837. Fue hijo de George Henry Isaacs, un judío británico oriundo de Jamaica que se estableció en Colombia y se convirtió al catolicismo, y de Manuela Ferrer Scarpetta, dama colombiana. Pasó su infancia entre las haciendas familiares del Valle del Cauca, especialmente en El Paraíso, entorno que marcó profundamente su sensibilidad artística."
      ],
      imageSrc: "./assets/images/04-valle-cauca.jpg",
      fallbackKey: "valle",
      mediaStyle: "compact",
      caption: "El Valle del Cauca: montañas, palmeras y el río Cauca que inspiraron la memoria poética de Isaacs.",
      paragraphsAfter: [
        "En 1848 viajó a Bogotá para cursar estudios secundarios, pero regresó al Cauca en 1852. Durante su juventud participó en las guerras civiles colombianas, contrajo matrimonio con Felisa González Umaña y enfrentó la ruina económica de las haciendas heredadas tras la muerte de su padre en 1861. En 1864 se integró a la tertulia literaria El Mosaico en Bogotá, donde sus poemas fueron recibidos con entusiasmo. Tras publicar María en 1867, ejerció cargos públicos, diplomáticos y educativos, y dedicó sus últimos años a exploraciones científicas y estudios etnográficos. Falleció en Ibagué el 17 de abril de 1895."
      ],
      table: {
        headers: ["Año", "Acontecimiento biográfico"],
        rows: [
          ["1837", "Nace en Santiago de Cali (Colombia) el 1 de abril."],
          ["1848–1852", "Realiza estudios en Bogotá; regresa al Valle del Cauca."],
          ["1856", "Se casa con Felisa González Umaña, con quien forma una numerosa familia."],
          ["1864", "Publica su primer libro de Poesías con el apoyo del grupo literario El Mosaico."],
          ["1867", "Publica María, obra que alcanza éxito inmediato en toda Hispanoamérica."],
          ["1895", "Muere en Ibagué el 17 de abril, tras años de dificultades económicas."]
        ]
      }
    },

    // PÁGINA 5 — 3. PRODUCCIÓN LITERARIA
    {
      id: "produccion-literaria",
      type: "album-section",
      tocTitle: "3. Producción Literaria",
      tocSubtitle: "Obras líricas, narrativas y ensayos",
      headerLeft: "3. Producción Literaria",
      kicker: "Sección 03 · Obra del Autor",
      title: "3. Producción Literaria",
      paragraphsBefore: [
        "Aunque Jorge Isaacs es recordado principalmente por María, su producción abarca la lírica, la narrativa, el teatro y el estudio científico y social. Su obra refleja tanto el idealismo romántico como su preocupación por la educación y la realidad cultural de Colombia."
      ],
      imageSrc: "./assets/images/05-manuscritos.jpg",
      fallbackKey: "manuscritos",
      mediaStyle: "compact",
      caption: "Manuscritos, pluma y libros de época: el oficio literario de Isaacs entre la poesía y la novela.",
      table: {
        headers: ["Obra", "Género", "Año", "Descripción breve"],
        rows: [
          ["Poesías", "Lírico", "1864", "Colección de poemas de tono melancólico, amoroso y descriptivo sobre la naturaleza caucana."],
          ["María", "Narrativo (Novela)", "1867", "Su obra cumbre; novela romántica que narra el amor puro y trágico entre Efraín y María."],
          ["La revolución radical en Antioquia", "Ensayo histórico", "1880", "Testimonio político y reflexivo sobre los conflictos civiles de su época."],
          ["Estudio sobre las tribus indígenas del Estado del Magdalena", "Ensayo etnográfico", "1884", "Investigación pionera sobre lenguas, costumbres y culturas indígenas de la región caribeña colombiana."],
          ["Amy Robsart y Paulina Lamberti", "Dramático (Teatro)", "Inéditas", "Piezas teatrales de corte romántico e histórico escritas por el autor."],
          ["Saulo y Camilo", "Narrativo (inconclusas)", "Póstumas", "Proyectos novelísticos que el autor no llegó a concluir."]
        ]
      }
    },

    // PÁGINA 6 — 4. GÉNERO LITERARIO Y ESTRUCTURA
    {
      id: "genero-literario",
      type: "album-section",
      tocTitle: "4. Género Literario y Estructura",
      tocSubtitle: "Corriente, narrador y estilo",
      headerLeft: "4. Género Literario",
      kicker: "Sección 04 · Análisis Formal",
      title: "4. Género Literario y Estructura",
      paragraphsBefore: [
        "María pertenece al género narrativo y a la especie de la novela romántica sentimental, con fuertes rasgos de costumbrismo. Se inscribe dentro del Romanticismo hispanoamericano, corriente que exalta los sentimientos profundos, la idealización de la mujer amada, la melancolía, el destino trágico y la comunión espiritual con la naturaleza."
      ],
      imageSrc: "./assets/images/06-jardin.jpg",
      fallbackKey: "jardin",
      mediaStyle: "compact",
      caption: "El jardín romántico y el espacio íntimo: rasgos esenciales del estilo poético y costumbrista de la obra.",
      table: {
        headers: ["Aspecto literario", "Caracterización en la obra"],
        rows: [
          ["Género y especie", "Género narrativo – Novela romántica sentimental y costumbrista."],
          ["Corriente literaria", "Romanticismo hispanoamericano (segunda mitad del siglo XIX)."],
          ["Narrador", "Narrador protagonista en primera persona (Efraín recuerda su historia desde la nostalgia)."],
          ["Estructura", "65 capítulos breves de ritmo pausado y tono evocador, precedidos por una dedicatoria «A los hermanos de Efraín»."],
          ["Estilo y lenguaje", "Prosa poética, rica en metáforas, descripciones sensoriales del paisaje y diálogos cargados de ternura y respeto."]
        ]
      }
    },

    // PÁGINA 7 — 5. PERSONAJES
    {
      id: "personajes",
      type: "album-section",
      tocTitle: "5. Personajes",
      tocSubtitle: "Principales y secundarios",
      headerLeft: "5. Personajes",
      kicker: "Sección 05 · Galería Humana",
      title: "5. Personajes",
      groups: [
        {
          heading: "Personajes Principales",
          highlight: true,
          items: [
            { label: "Efraín", text: "Joven sensible, culto, noble y profundamente enamorado. Regresa de Bogotá a la hacienda familiar y descubre que el cariño infantil hacia María se ha transformado en un amor apasionado y puro. Es también quien narra la historia desde el recuerdo." },
            { label: "María (Esther)", text: "Prima de Efraín, criada como una hija más en la hacienda El Paraíso. Encarna el ideal romántico femenino: dulce, recatada, fiel y llena de ternura. Padece una enfermedad hereditaria (epilepsia) que amenaza su vida y vuelve trágico su destino." }
          ]
        },
        {
          heading: "Personajes Secundarios",
          highlight: false,
          items: [
            { label: "El padre de Efraín", text: "Hombre trabajador, recto y protector. Ama sinceramente a María, pero prioriza la formación profesional de Efraín en Europa, decisión que desencadena la separación fatal." },
            { label: "La madre de Efraín", text: "Figura serena, comprensiva y afectuosa. Apoya en silencio el amor de los jóvenes y cuida de María con devoción maternal." },
            { label: "Emma", text: "Hermana mayor de Efraín y confidente inseparable de María. Acompaña a la protagonista hasta sus últimos momentos y entrega a Efraín sus recuerdos póstumos." },
            { label: "Salomón", text: "Padre biológico de María y primo del padre de Efraín. Hombre judío residente en Jamaica que, tras enviudar de Sara (quien padecía la misma enfermedad hereditaria), confía a su pequeña hija Esther a la familia de Efraín para que crezca protegida y bautizada como María." },
            { label: "Carlos", text: "Amigo de infancia de Efraín que corteja brevemente a María, pero se retira con hidalguía al comprender el amor verdadero que existe entre los protagonistas." },
            { label: "Braulio y Tránsito", text: "Pareja de campesinos trabajadores y leales que representan el amor sencillo y feliz, en contraste con el destino trágico de Efraín y María." },
            { label: "Feliciana (Nay) y Sinar", text: "Esclava africana acogida con afecto por la familia y su amado en África. Su historia intercalada introduce una mirada compasiva contra la esclavitud." },
            { label: "Mayo", text: "El fiel perro de Efraín, símbolo de lealtad y memoria del hogar; su envejecimiento y muerte acompañan la decadencia emocional de la hacienda." }
          ]
        }
      ]
    },

    // PÁGINA 8 — 6. ARGUMENTO
    {
      id: "argumento",
      type: "album-section",
      tocTitle: "6. Argumento",
      tocSubtitle: "Inicio, nudo y desenlace",
      headerLeft: "6. Argumento",
      kicker: "Sección 06 · Síntesis Narrativa",
      title: "6. Argumento",
      imageSrc: "./assets/images/08-efrain-maria.jpg",
      fallbackKey: "efrainMaria",
      mediaStyle: "compact",
      caption: "Efraín y María en los corredores de la hacienda El Paraíso, rodeados de rosas y promesas.",
      groups: [
        {
          heading: "Estructura de la Historia",
          highlight: false,
          items: [
            { label: "Inicio", text: "Efraín regresa a la hacienda familiar en el Valle del Cauca tras seis años de estudios en Bogotá. Al reencontrarse con su prima María —quien había llegado de niña desde Jamaica tras quedar huérfana de madre—, queda cautivado por su belleza, dulzura e inteligencia. Entre paseos por el jardín, lecturas compartidas y gestos delicados, nace entre ambos un amor profundo y sincero." },
            { label: "Nudo", text: "La felicidad de los jóvenes se ve amenazada por dos fuerzas: la enfermedad nerviosa hereditaria que sufre María y la decisión del padre de Efraín de enviarlo a Londres para estudiar medicina. El padre accede a que se casen cuando Efraín regrese convertido en médico. Durante la separación, los enamorados mantienen viva su esperanza mediante cartas llenas de ternura; sin embargo, la salud de María se agrava progresivamente y presagios sombríos, como la aparición de un ave negra, anuncian la tragedia." },
            { label: "Desenlace", text: "Al recibir la noticia de la gravedad de María, Efraín emprende un viaje desesperado de regreso desde Europa, atravesando el mar y el río Dagua con la esperanza de llegar a tiempo. Cuando finalmente arriba a la hacienda, descubre con profundo dolor que María ha fallecido días antes, aferrada hasta el final al recuerdo de su amado. Emma le entrega las últimas cartas y la trenza de cabello que María dejó para él. Tras visitar su tumba y despedirse de la hacienda vacía, Efraín parte hacia lo desconocido, llevando consigo una nostalgia imborrable." }
          ]
        }
      ]
    },

    // PÁGINA 9 — 7. TEMA
    {
      id: "tema",
      type: "album-section",
      tocTitle: "7. Tema",
      tocSubtitle: "Tema principal y subtemas",
      headerLeft: "7. Tema",
      kicker: "Sección 07 · Ejes Temáticos",
      title: "7. Tema",
      calloutTop: {
        title: "Tema Principal",
        text: "El amor puro, idealizado y trágico entre Efraín y María, un sentimiento capaz de trascender la distancia y el tiempo, pero interrumpido por la enfermedad y la muerte."
      },
      imageSrc: "./assets/images/09-rosas-cartas.jpg",
      fallbackKey: "simbolos",
      mediaStyle: "compact",
      caption: "Las rosas, las cartas y el ave negra sintetizan el amor fiel, la espera y el presentimiento trágico.",
      groups: [
        {
          heading: "Subtemas Relevantes",
          highlight: false,
          items: [
            { label: "La naturaleza como espejo del alma", text: "El paisaje del Valle del Cauca refleja la alegría del enamoramiento y la tristeza de la despedida." },
            { label: "El valor de la familia y las costumbres rurales", text: "La vida patriarcal, la hospitalidad, las faenas del campo y las celebraciones tradicionales." },
            { label: "La fragilidad de la vida y el destino", text: "La enfermedad hereditaria y la impotencia humana frente a la muerte." },
            { label: "La esclavitud y la dignidad humana", text: "Presentada con sensibilidad a través del relato de Nay (Feliciana) y Sinar." }
          ]
        }
      ]
    },

    // PÁGINA 10 — 8. MENSAJE
    {
      id: "mensaje",
      type: "album-section",
      tocTitle: "8. Mensaje",
      tocSubtitle: "Valores éticos y enseñanzas",
      headerLeft: "8. Mensaje",
      kicker: "Sección 08 · Reflexión Humana",
      title: "8. Mensaje",
      dropcap: true,
      paragraphsBefore: [
        "María nos invita a valorar el amor auténtico basado en el respeto, la ternura y la fidelidad, lejos del egoísmo o la superficialidad. También nos enseña a apreciar el tiempo que compartimos con nuestros seres queridos, pues la vida es frágil y las oportunidades que se postergan no siempre regresan."
      ],
      imageSrc: "./assets/images/10-recuerdo.jpg",
      fallbackKey: "mensaje",
      mediaStyle: "compact",
      caption: "El recuerdo permanente y la despedida: el amor verdadero trasciende la ausencia física.",
      inlineQuote: "«¡Oh! ¡Cómo hubiera podido yo vivir sin ella, si toda mi existencia había sido suya!»",
      paragraphsAfter: [
        "Asimismo, la novela deja una enseñanza de gratitud hacia nuestras raíces: el hogar, la familia, la naturaleza y la memoria de quienes nos amaron forman parte esencial de nuestra identidad y nos acompañan incluso después de la partida."
      ]
    },

    // PÁGINA 11 — 9. APRECIACIÓN CRÍTICA
    {
      id: "apreciacion-critica",
      type: "album-section",
      tocTitle: "9. Apreciación Crítica",
      tocSubtitle: "Valoración personal y actual",
      headerLeft: "9. Apreciación Crítica",
      kicker: "Sección 09 · Juicio Personal",
      title: "9. Apreciación Crítica",
      dropcap: true,
      paragraphsBefore: [
        "Leer María hoy, en una época donde todo ocurre con prisa, resulta una experiencia distinta y muy conmovedora. Lo que más me llamó la atención de la novela es la paciencia y la delicadeza con que Efraín y María construyen su cariño: no necesitan grandes gestos, les basta una flor en el escritorio, una mirada o una carta esperada durante meses para demostrarse cuánto se quieren.",
        "Al mismo tiempo, la historia me hizo reflexionar sobre cómo las decisiones tomadas con buena intención —como el viaje de Efraín a Londres para asegurar su futuro— pueden costar lo más valioso que tenemos: el tiempo junto a las personas que amamos. El final es triste, pero se siente honesto y humano, porque nos recuerda que el amor verdadero no desaparece con la ausencia, sino que se queda guardado en la memoria."
      ],
      calloutBottom: {
        title: "Valoración Final",
        text: "Considero que María merece seguir leyéndose en el área de Comunicación porque enseña a sentir con profundidad, a respetar a los demás y a mirar con cariño el lugar donde crecimos. Su lenguaje poético y la sensibilidad de sus personajes la convierten en una obra inolvidable de la literatura hispanoamericana."
      }
    },

    // PÁGINA 12 — 10. ANEXOS Y BIBLIOGRAFÍA
    {
      id: "anexos-bibliografia",
      type: "album-section",
      tocTitle: "10. Anexos y Bibliografía",
      tocSubtitle: "Símbolos, glosario y fuentes",
      headerLeft: "10. Anexos y Bibliografía",
      kicker: "Sección 10 · Cierre Documental",
      title: "10. Anexos y Bibliografía",
      table: {
        headers: ["Símbolo (Anexo A)", "Significado en la obra"],
        rows: [
          ["Las rosas", "Representan la pureza, la juventud y el amor silencioso que María deposita cada mañana para Efraín."],
          ["El ave negra", "Anuncia el presagio de la desgracia, la enfermedad y la muerte inevitable de María."],
          ["Las cartas", "Son el puente afectivo que mantiene unidos a los enamorados pese al océano que los separa."],
          ["La trenza de cabello", "Último obsequio de María; simboliza su entrega eterna y la permanencia del recuerdo."]
        ]
      },
      groups: [
        {
          heading: "Anexo B: Glosario Breve",
          highlight: false,
          items: [
            { label: "Costumbrismo", text: "Tendencia literaria que describe con detalle las tradiciones, el habla y la vida cotidiana de una región." },
            { label: "Idilio", text: "Relación amorosa tierna, pura y poética, generalmente ambientada en un entorno natural." },
            { label: "Patriarcal", text: "Organización familiar en la que el padre ejerce la autoridad principal y toma las decisiones del hogar." },
            { label: "Presagio", text: "Señal o presentimiento que anuncia un suceso futuro, por lo general triste o trágico." }
          ]
        }
      ],
      bibliography: [
        "Isaacs, Jorge (1867). María. Edición clásica de literatura hispanoamericana.",
        "Anderson Imbert, Enrique (1970). Historia de la literatura hispanoamericana. Fondo de Cultura Económica.",
        "Ministerio de Educación del Perú (MINEDU). Materiales de Comunicación – Educación Básica Alternativa."
      ]
    },

    // PÁGINA 13 — GALERÍA ILUSTRADA DE ESCENAS (completa el pliego abierto con la Pág. 12)
    {
      id: "galeria-escenas",
      type: "gallery",
      tocTitle: "Galería de Escenas",
      tocSubtitle: "Recorrido visual ampliable",
      headerLeft: "Galería Ilustrada",
      kicker: "Anexo Visual",
      title: "Escenas y Símbolos de María",
      intro: "Haz clic sobre cualquier lámina para abrir la vista ampliada y apreciar los escenarios centrales de la novela.",
      items: [
        { title: "Hacienda El Paraíso", imageSrc: "./assets/images/01-hacienda.jpg", fallbackKey: "hacienda", caption: "Hacienda El Paraíso, escenario del amor romántico en el Valle del Cauca." },
        { title: "Valle del Cauca", imageSrc: "./assets/images/04-valle-cauca.jpg", fallbackKey: "valle", caption: "Montañas, palmeras y el río Cauca que inspiraron la memoria poética de Isaacs." },
        { title: "Efraín y María", imageSrc: "./assets/images/08-efrain-maria.jpg", fallbackKey: "efrainMaria", caption: "Efraín y María en los corredores de la hacienda El Paraíso." },
        { title: "Rosas, Cartas y Ave Negra", imageSrc: "./assets/images/09-rosas-cartas.jpg", fallbackKey: "simbolos", caption: "Síntesis simbólica del amor fiel, la espera y el presentimiento trágico." }
      ]
    },

    // PÁGINA 14 — CONTRAPORTADA TAPA DURA
    {
      id: "contraportada",
      type: "back-cover",
      tocTitle: "Contraportada",
      tocSubtitle: "Cierre de edición",
      badge: "CEBA «José María Arguedas» · Lima – Perú 2026",
      title: "MARÍA",
      subtitle: "Álbum Literario de Análisis Narrativo elaborado por María Santos Coronel Carrasco para el área de Comunicación.",
      author: "Volver a la portada ↺",
      svg: FALLBACK_ARTWORKS.emblem
    }
  ]
};