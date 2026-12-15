// MEMORIAS DEL BILLAR URUGUAYO — serie semanal de la FEBIU.
// Para agregar una entrega nueva: copiar el bloque de la ultima entrega al FINAL de ENTREGAS, cambiar el numero,
// el texto, las imagenes (carpeta public/memorias/NN/) y las fuentes. Mientras diga estado: 'borrador' NO se ve en
// el indice ni en la portada; se puede revisar entrando a /portada/memorias/N?borrador=1.
// Para publicarla: cambiar estado a 'publicado' y poner la fecha ('AAAA-MM-DD').
// Cada entrega tiene: numero, titulo, bajada, resumen, cuerpo, fuentes, compartir (WhatsApp/Facebook) y registroInterno (creditos/permisos, no se muestra).
// Enlace permanente de cada entrega: /portada/memorias/N
// Formato del texto: *cursiva* y **negrita**. El contenido historico no se modifica sin consulta.

export type Bloque =
  | { t: 'p'; texto: string; inicial?: boolean }
  | { t: 'h2'; texto: string }
  | { t: 'cita'; texto: string }
  | { t: 'enlace'; url: string; etiqueta: string }
  | { t: 'fig'; src: string; alt: string; pie: string };

export interface Fuente { texto: string; enlace?: { url: string; etiqueta: string } }

export interface Entrega {
  numero: number;
  estado: 'borrador' | 'publicado';
  fecha: string | null;          // fecha de publicacion AAAA-MM-DD (solo cuando se publica)
  titulo: string;
  bajada: string;                // subtitulo debajo del titulo
  resumen: string;               // texto breve para el indice y para compartir
  portada: string;               // imagen del indice
  portadaAlt: string;
  cuerpo: Bloque[];
  fuentes: Fuente[];
  proxima?: string;
  // Datos para compartir por WhatsApp / Facebook (van en el HTML inicial de la pagina)
  compartir: { descripcion: string; imagen: string; imagenAutorizada: boolean };
  // Registro interno: NO se muestra en la web. Creditos, permisos y verificaciones pendientes.
  registroInterno: string[];
}

export const ENTREGAS: Entrega[] = [
  {
    numero: 1,
    estado: 'publicado', // publicada el 24/11/2026 con autorizacion expresa de Capo
    fecha: '2026-11-24',
    titulo: 'Los orígenes del billar en Uruguay',
    bajada: 'De los antiguos cafés montevideanos a los primeros pasos de la organización deportiva.',
    resumen: 'Primera entrega de Memorias del Billar Uruguayo: del billar en los cafés montevideanos del siglo XIX a la organización federativa.',
    portada: '/memorias/01/cafe-independencia.jpg',
    portadaAlt: 'Fachada histórica del Café Independencia, con la palabra Billares en el vidrio',
    cuerpo: [
      { t: 'fig', src: '/memorias/01/cafe-independencia.jpg', alt: 'Fachada histórica del Café Independencia, con la palabra Billares en el vidrio',
        pie: '**Café Independencia, Plaza Independencia, Montevideo, década de 1920 (aprox.). Fotografía de autores municipales. Centro de Fotografía de Montevideo – Intendencia de Montevideo. Archivo N.º 0574FMHB.CDF.IMO.UY.**' },
      { t: 'p', inicial: true, texto: 'Mucho antes de los campeonatos nacionales y de las grandes actuaciones internacionales, el billar ya tenía un lugar en la vida social montevideana. Los cafés reunían a vecinos, viajeros y aficionados alrededor de sus mesas, en espacios donde el entretenimiento convivía con la conversación y el intercambio de noticias.' },
      { t: 'h2', texto: 'Una pista documental de 1841' },
      { t: 'p', texto: 'El historiador Juan Antonio Varese, al estudiar los antiguos cafés de Montevideo, recuperó anuncios de prensa que permiten rastrear la presencia del billar en la primera mitad del siglo XIX. En *El Nacional* del 14 de abril de 1841 figura el aviso de un establecimiento de «Billar y Café» en la calle San Luis, número 57, a cargo del señor Bernard.' },
      { t: 'p', texto: 'Otros avisos de aquel mismo año mencionan fondas, cafés y billares en distintos puntos de la ciudad. No se trata todavía de un registro de competencias deportivas, sino de una evidencia de que el juego formaba parte de la oferta de aquellos establecimientos.' },
      { t: 'h2', texto: 'Los cafés como espacios de encuentro' },
      { t: 'p', texto: 'En una época anterior a los clubes especializados y a los sistemas modernos de torneos, las mesas instaladas en los cafés ofrecían un lugar de práctica y reunión. Allí podían observarse las destrezas de jugadores experimentados, aprender golpes y compartir partidas.' },
      { t: 'p', texto: 'La evolución de ese ambiente social hacia una actividad organizada no fue inmediata. Reconstruirla exige reunir avisos, fotografías, recuerdos y registros de las instituciones que aparecieron con el paso de las décadas.' },
      { t: 'h2', texto: 'El recuerdo del Café Vaccaro' },
      { t: 'p', texto: 'Entre los nombres asociados a la memoria del billar montevideano aparece el Café Vaccaro, en el barrio Goes. Un reportaje de la revista *Ahora*, publicado en octubre de 1972, evocó a jugadores de comienzos del siglo XX y recuperó testimonios vinculados con ese establecimiento.' },
      { t: 'fig', src: '/memorias/01/cafe-vaccaro.jpg', alt: 'Obra del pintor Álvaro Saralegui Rosé que representa el Café Vaccaro, en el barrio Goes, Montevideo',
        pie: '**Café Vaccaro, barrio Goes, Montevideo.** Obra del pintor Álvaro Saralegui Rosé. Reproducida con autorización de Juan Antonio Varese. Fuente: revista *Raíces*.' },
      { t: 'p', texto: 'Esos relatos nos acercan a una etapa en la que la fama de los buenos billaristas se construía ante quienes observaban sus partidas. Son recuerdos que merecen conservarse, pero también contrastarse con otras fuentes para distinguir con precisión fechas, nombres y resultados.' },
      { t: 'h2', texto: '1936: un hito de la organización federativa' },
      { t: 'p', texto: 'El reportaje de *Ahora* de 1972 señala el año 1936 como fecha de fundación de la Federación Uruguaya de Billar y menciona entre sus impulsores a Francisco Ferraro, Doroteo Sena, Favaro, Luis Adami, Daniel Silva Corres, Sarda Folle y José Alzpuru.' },
      { t: 'p', texto: 'Este dato abre una investigación fundamental: conocer los primeros estatutos, las autoridades y los clubes vinculados a aquella Federación, y establecer documentalmente su relación con las estructuras federativas posteriores.' },
      { t: 'cita', texto: 'La historia del billar uruguayo comenzó mucho antes de sus grandes títulos: también vive en los cafés, las mesas y las personas que transmitieron su afición de una generación a otra.' },
      { t: 'h2', texto: 'Una memoria para construir entre todos' },
      { t: 'p', texto: 'Con esta serie, la Federación de Billar del Uruguay se propone reunir y divulgar documentos, fotografías, resultados y testimonios sobre el desarrollo del deporte en el país. Cada nueva entrega incorporará protagonistas y episodios de distintas épocas, con el compromiso de identificar las fuentes y señalar los datos que aún requieran confirmación.' },
      { t: 'p', texto: 'Invitamos a los clubes, jugadores y familias a colaborar con recuerdos, recortes de prensa, fotografías y documentos que permitan enriquecer esta historia compartida.' },
    ],
    fuentes: [
      { texto: '**Juan Antonio Varese.** «Influencia francesa en los cafés montevideanos (1.ª parte)», revista *Raíces*. Incluye referencias a avisos de *El Nacional* de 1841.',
        enlace: { url: 'https://raicesuruguay.com/raices/varese05.html', etiqueta: 'Consultar investigación' } },
      { texto: '**Revista Ahora.** Reportaje sobre el billar uruguayo, 8 de octubre de 1972. Documento histórico utilizado para las referencias al Café Vaccaro y a la Federación de 1936.',
        enlace: { url: 'https://sitiosdememoria.uy/sites/default/files/2025-07/10/ahora.-revista-de-los-domingos_n16_f8-10-1972.pdf', etiqueta: 'Consultar facsímil' } },
      { texto: '**Imágenes:** la fotografía del Café Independencia pertenece al archivo histórico del Centro de Fotografía de Montevideo (Intendencia de Montevideo), liberado bajo licencia CC0 1.0 Universal. La obra del Café Vaccaro, del pintor Álvaro Saralegui Rosé, se reproduce con autorización de Juan Antonio Varese.',
        enlace: { url: 'https://cdf.montevideo.gub.uy/fotografias/bares-y-almacenes', etiqueta: 'Ver ficha en el CdF' } },
    ],
    compartir: {
      descripcion: 'Un recorrido por los antiguos cafés montevideanos, los primeros jugadores y los antecedentes de la organización federativa del billar uruguayo.',
      imagen: '/memorias/01/cafe-independencia.jpg',
      imagenAutorizada: true, // CC0 1.0 verificada el 17/11/2026 (CdF 0574FMHB)
    },
    registroInterno: [
      'Café Independencia (cafe-independencia.jpg): VERIFICADO el 17/11/2026. Es la misma fotografía de la ficha del Centro de Fotografía de Montevideo, archivo 0574FMHB.CDF.IMO.UY (Café Independencia, Plaza Independencia, década de 1920 aprox.; autoría: fotógrafos municipales). Ficha: https://cdf.montevideo.gub.uy/fotografias/bares-y-almacenes . Condiciones: el CdF libera su archivo histórico municipal (FMH) bajo licencia CC0 1.0 Universal (https://cdf.montevideo.gub.uy/articulo/el-archivo-historico-disponible-en-alta-resolucion). Nota del CdF: las fotos ingresadas por donación de particulares se rigen por otro reglamento; esta es del fondo municipal (código FMH). Mantener el crédito del epígrafe.',
      'Café Vaccaro (cafe-vaccaro.jpg): NO es una fotografía; es una obra del pintor Álvaro Saralegui Rosé, localizada en la revista Raíces. Juan Antonio Varese autorizó por correo electrónico su uso en la web institucional de FEBIU, con la condición de mencionar su nombre y el del pintor (17/11/2026). Autorización resuelta; conservar el correo.',
      'Fuente documental disponible para futuras entregas: Juan Antonio Varese ofreció textos y dibujos de sus libros, citando libro, autor y edición: Personajes y tertulias en cafés y bares de Montevideo (Planeta, 2018); Crónicas del tiempo libre (Planeta, 2020); Cafés montevideanos con historias (Planeta, 2023); Cafés & cafeterías (Planeta, 2025). Los de 2018 y 2023 tienen referencias útiles a billares y cafés antiguos. Comprobar en cada uso que esté comprendido en su autorización. No se incorporó nada a la entrega N.º 1.',
      'La entrega sigue en borrador hasta autorización expresa. La imagen para compartir en redes es la del Café Independencia (compartir.imagenAutorizada = true, CC0 1.0 verificada).',
    ],
    proxima: 'Los grandes maestros de los antiguos cafés: protagonistas y recuerdos de los primeros años del billar uruguayo.',
  },
  {
    numero: 2,
    estado: 'publicado', // publicada el 15/12/2026 con autorizacion expresa de FEBIU (Capo)
    fecha: '2026-12-15',
    titulo: 'Los grandes maestros de los antiguos cafés',
    bajada: 'El Mellao, El Tito y don Gregorio De Paulo: tres nombres que nos acercan a los primeros tiempos del billar uruguayo, cuando el talento y la destreza se ponían a prueba alrededor de las mesas de los cafés montevideanos.',
    resumen: 'Segunda entrega de Memorias del Billar Uruguayo: El Mellao, El Tito y don Gregorio De Paulo, tres grandes maestros de los antiguos cafés montevideanos.',
    portada: '/memorias/02/recreacion-salon.jpg',
    portadaAlt: 'Recreación artística en sepia de un salón de billar de principios del siglo XX: un jugador se inclina sobre la mesa y varios hombres lo observan',
    cuerpo: [
      { t: 'fig', src: '/memorias/02/recreacion-salon.jpg', alt: 'Recreación artística en sepia de un salón de billar de principios del siglo XX: un jugador se inclina sobre la mesa y varios hombres lo observan',
        pie: '**Recreación artística mediante inteligencia artificial** del ambiente de los salones de billar de principios del siglo XX. No corresponde a una fotografía original ni representa a los protagonistas identificados en esta nota.' },
      { t: 'p', inicial: true, texto: 'Mucho antes de que nuestro deporte contara con una organización federativa, el billar ya formaba parte de la vida social de Montevideo.' },
      { t: 'p', texto: 'En nuestra primera entrega recorrimos algunos de los establecimientos que marcaron sus comienzos. Hoy queremos detenernos en sus protagonistas: aquellos jugadores que, con su habilidad y personalidad, dejaron una huella en la memoria de los aficionados.' },
      { t: 'p', texto: 'Los testimonios sobre estos tres jugadores fueron recogidos por los periodistas Carlos Genta y Juan Elcano en un reportaje publicado en 1972 por la revista dominical de *Ahora*, a partir de la obra del escritor uruguayo Juan Carlos Patrón. Gracias a ellos podemos acercarnos a las historias de tres grandes exponentes de aquellos tiempos.' },
      { t: 'p', texto: 'Esa obra de Patrón, «Goes y el viejo café Vaccaro», nos devuelve al Café Vaccaro, el establecimiento del barrio Goes que ya evocamos en nuestra primera entrega. Es el hilo que une aquellos primeros recuerdos con los protagonistas de hoy.' },
      { t: 'h2', texto: 'El Mellao y El Tito: maestros de la carambola' },
      { t: 'p', texto: 'A comienzos del siglo XX, dos jugadores conocidos popularmente como El Mellao y El Tito sobresalían por su dominio de la carambola.' },
      { t: 'p', texto: 'Su nivel de juego era tan elevado que resultaba difícil encontrar adversarios capaces de competir con ellos en igualdad de condiciones. Para equilibrar las partidas, concedían ventajas a sus oponentes.' },
      { t: 'p', texto: 'Desconocemos todavía sus nombres completos, sus fechas de nacimiento y buena parte de sus trayectorias. Sin embargo, el hecho de que sus apodos hayan perdurado en las crónicas históricas constituye un testimonio del reconocimiento que alcanzaron entre sus contemporáneos.' },
      { t: 'h2', texto: 'Don Gregorio De Paulo: el maestro del casín' },
      { t: 'p', texto: 'Otra figura destacada fue don Gregorio De Paulo, recordado por su extraordinaria habilidad en el casín.' },
      { t: 'p', texto: 'Entre las anécdotas recogidas en el reportaje de *Ahora* a partir de la obra de Juan Carlos Patrón se encuentra una particularmente llamativa: De Paulo jugaba utilizando un solo brazo, mientras llevaba la mano izquierda en el bolsillo del saco.' },
      { t: 'p', texto: 'También era capaz de conceder ventajas a sus adversarios, demostrando un notable dominio técnico del juego.' },
      { t: 'p', texto: 'Más de un siglo después, estos testimonios nos permiten reconocer la importancia que ya tenían la precisión, el control y la destreza en el billar de aquellos años.' },
      { t: 'h2', texto: 'Cuando los cafés eran escuelas de billar' },
      { t: 'p', texto: 'En una época anterior a las estructuras deportivas que conocemos actualmente, los cafés constituían espacios de encuentro y transmisión de conocimientos.' },
      { t: 'p', texto: 'La observación de los jugadores más experimentados, el intercambio de experiencias y la práctica eran parte de una cultura que fue construyendo las bases de nuestro deporte.' },
      { t: 'p', texto: 'Aquellos maestros representan una generación de billaristas cuya historia todavía tiene mucho por descubrir.' },
      { t: 'h2', texto: 'Un testimonio recuperado en 1972' },
      { t: 'p', texto: 'El 8 de octubre de 1972, la revista dominical del diario *Ahora* publicó un reportaje titulado «El billar: donde la carambola no es casual».' },
      { t: 'p', texto: 'El reportaje, firmado por los periodistas Carlos Genta y Juan Elcano, incluye un apartado dedicado al billar uruguayo en el que recuperaron los recuerdos de Juan Carlos Patrón, contenidos en su obra «Goes y el viejo café Vaccaro».' },
      { t: 'p', texto: 'Este documento constituye una valiosa referencia para conocer a los protagonistas de aquella etapa y comprender los antecedentes de la posterior organización del billar federado.' },
      { t: 'enlace', url: 'https://sitiosdememoria.uy/sites/default/files/2025-07/10/ahora.-revista-de-los-domingos_n16_f8-10-1972.pdf#page=23', etiqueta: 'Ver el documento original: revista de los domingos del diario Ahora, 8 de octubre de 1972 (página 23)' },
      { t: 'h2', texto: 'Preservar nuestra historia' },
      { t: 'p', texto: 'Desde la Federación de Billar del Uruguay entendemos que conocer nuestro pasado es también una manera de fortalecer nuestro presente y construir nuestro futuro.' },
      { t: 'p', texto: 'La recuperación de nombres, fotografías, documentos y testimonios forma parte del compromiso institucional de preservar la memoria de nuestro deporte.' },
      { t: 'p', texto: 'Invitamos a todos aquellos que posean materiales históricos relacionados con el billar uruguayo a compartirlos con nuestra Federación.' },
      { t: 'p', texto: 'Cada documento recuperado es una página de nuestra historia que podremos transmitir a las futuras generaciones.' },
    ],
    fuentes: [
      { texto: '**Revista dominical del diario Ahora,** 8 de octubre de 1972. «El billar: donde la carambola no es casual», por Carlos Genta y Juan Elcano; apartado «El billar en el Uruguay». Documento digitalizado.',
        enlace: { url: 'https://sitiosdememoria.uy/sites/default/files/2025-07/10/ahora.-revista-de-los-domingos_n16_f8-10-1972.pdf#page=23', etiqueta: 'Consultar el documento digitalizado' } },
      { texto: '**Juan Carlos Patrón,** *Goes y el viejo café Vaccaro*. Montevideo, Editorial Alfa, 1968. Obra citada en el reportaje de *Ahora*.' },
      { texto: '**Imagen:** recreación artística generada mediante inteligencia artificial; no es una fotografía original ni representa a personas identificadas en la nota.' },
    ],
    compartir: {
      descripcion: 'El Mellao, El Tito y don Gregorio De Paulo: tres nombres que nos acercan a los primeros tiempos del billar uruguayo en los cafés montevideanos.',
      imagen: '/memorias/02/recreacion-salon.jpg',
      imagenAutorizada: true, // imagen propia de FEBIU (recreación con IA), sin terceros
    },
    registroInterno: [
      'Texto e indicaciones recibidos de Capo el 15/12/2026 (borrador preparado con ChatGPT). Texto cargado tal cual; contenido histórico sin modificar.',
      'Imagen principal: recreación artística con IA, ya en tratamiento sepia, aportada por Capo. Lleva el pie de foto indicado. No se reutilizaron las fotos del Café Independencia ni del Café Vaccaro de la entrega N.º 1.',
      'Recorte de la revista Ahora: NO incluido (no hay autorización para reproducirlo); solo el enlace al facsímil digitalizado (sitiosdememoria.uy, página 23). Si se obtiene permiso, sumarlo en la sección «Un testimonio recuperado en 1972».',
      'Portada del libro de Juan Carlos Patrón «Goes y el viejo café Vaccaro»: NO incluida (no se dispone de una imagen auténtica y apta). Solo la referencia bibliográfica del Parlamento.',
      'Ajustes de la evaluación editorial recibida el 15/12/2026 (Vaccaro, autores Genta y Elcano, referencia Patrón/Editorial Alfa 1968, pie en negrita, fecha). Autoría Genta/Elcano y datos de edición indicados por FEBIU; no pudieron verificarse desde el servidor (el facsímil no es accesible desde aquí). Eliminado el enlace bibliográfico del Parlamento (error 403); no se halló otra ficha directa.',
      'Publicada el 15/12/2026 con autorización expresa de FEBIU.',
    ],
    proxima: '1936: el nacimiento del billar federado en Uruguay. Un recorrido por los pioneros de la organización institucional de nuestro deporte.',
  },
];

export const publicadas = () =>
  ENTREGAS.filter(e => e.estado === 'publicado').sort((a, b) => b.numero - a.numero);
