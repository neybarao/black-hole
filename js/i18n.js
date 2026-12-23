export const UI = {
  pt: {
    title: 'Horizon — buracos negros e outros abismos do cosmos',
    desc: 'Explore em 3D o Sistema Solar com seus oito planetas, um buraco negro, um pulsar, Betelgeuse, uma nebulosa e uma galáxia espiral. Descubra como funcionam e tire fotos em 4K.',
    kicker: 'Uma viagem pelos objetos mais extremos do Universo',
    lead: 'Chegue perto de um buraco negro, veja a luz se curvar, atravesse o feixe de um pulsar e visite os planetas do nosso Sistema Solar.',
    start: 'Iniciar viagem',
    controlsHint: 'Arraste em qualquer direção para girar · role ou faça pinça para aproximar · melhor com fones',
    groupDeep: 'Espaço profundo', groupSolar: 'Sistema Solar', groups: 'Regiões do espaço', credit: 'Mapas dos planetas e do céu:',
    tabHow: 'Como funciona', tabNumbers: 'Números', tabFacts: 'Curiosidades',
    more: 'Saiba mais',
    note: 'Cena artística, fora de escala. Valores aproximados: as estimativas variam entre estudos.',
    hint: 'Arraste em qualquer direção para ver outros ângulos · toque de novo no corpo ativo para recentralizar',
    sound: 'Som ambiente', photo: 'Modo foto', cinema: 'Modo contemplação', info: 'Mostrar ou ocultar informações',
    prev: 'Anterior', next: 'Próximo', exitCinema: 'Sair do modo contemplação', close: 'Fechar', lang: 'Idioma',
    pause: 'Pausar movimento', exit: 'Sair', shot: 'Salvar imagem em alta resolução',
    photoWorking: 'Gerando imagem em alta resolução…', photoSaved: 'Imagem salva:', photoFail: 'Não foi possível gerar a imagem neste dispositivo.', photoReady: 'Imagem pronta:', saveImage: 'Salvar imagem'
  },
  en: {
    title: 'Horizon — black holes and other cosmic abysses',
    desc: 'Explore the Solar System and its eight planets, a black hole, a pulsar, Betelgeuse, a nebula and a spiral galaxy in 3D. Learn how they work and take 4K photos.',
    kicker: 'A journey through the most extreme objects in the Universe',
    lead: 'Get close to a black hole, watch light bend, cross the beam of a pulsar and visit the planets of our Solar System.',
    start: 'Start the journey',
    controlsHint: 'Drag in any direction to rotate · scroll or pinch to zoom · best with headphones',
    groupDeep: 'Deep space', groupSolar: 'Solar System', groups: 'Regions of space', credit: 'Planet and sky maps:',
    tabHow: 'How it works', tabNumbers: 'Numbers', tabFacts: 'Did you know',
    more: 'Learn more',
    note: 'Artistic scene, not to scale. Approximate values: estimates vary between studies.',
    hint: 'Drag in any direction for new angles · tap the active body again to recenter',
    sound: 'Ambient sound', photo: 'Photo mode', cinema: 'Contemplation mode', info: 'Show or hide information',
    prev: 'Previous', next: 'Next', exitCinema: 'Exit contemplation mode', close: 'Close', lang: 'Language',
    pause: 'Pause motion', exit: 'Exit', shot: 'Save high-resolution image',
    photoWorking: 'Rendering high-resolution image…', photoSaved: 'Image saved:', photoFail: 'Could not render the image on this device.', photoReady: 'Image ready:', saveImage: 'Save image'
  },
  es: {
    title: 'Horizon — agujeros negros y otros abismos del cosmos',
    desc: 'Explora en 3D el Sistema Solar con sus ocho planetas, un agujero negro, un púlsar, Betelgeuse, una nebulosa y una galaxia espiral. Descubre cómo funcionan y toma fotos en 4K.',
    kicker: 'Un viaje por los objetos más extremos del Universo',
    lead: 'Acércate a un agujero negro, mira cómo se curva la luz, atraviesa el haz de un púlsar y visita los planetas de nuestro Sistema Solar.',
    start: 'Iniciar el viaje',
    controlsHint: 'Arrastra en cualquier dirección para girar · desplaza o pellizca para acercar · mejor con auriculares',
    groupDeep: 'Espacio profundo', groupSolar: 'Sistema Solar', groups: 'Regiones del espacio', credit: 'Mapas de los planetas y del cielo:',
    tabHow: 'Cómo funciona', tabNumbers: 'Números', tabFacts: 'Curiosidades',
    more: 'Saber más',
    note: 'Escena artística, fuera de escala. Valores aproximados: las estimaciones varían entre estudios.',
    hint: 'Arrastra en cualquier dirección para ver otros ángulos · toca de nuevo el cuerpo activo para recentrar',
    sound: 'Sonido ambiente', photo: 'Modo foto', cinema: 'Modo contemplación', info: 'Mostrar u ocultar información',
    prev: 'Anterior', next: 'Siguiente', exitCinema: 'Salir del modo contemplación', close: 'Cerrar', lang: 'Idioma',
    pause: 'Pausar movimiento', exit: 'Salir', shot: 'Guardar imagen en alta resolución',
    photoWorking: 'Generando imagen en alta resolución…', photoSaved: 'Imagen guardada:', photoFail: 'No se pudo generar la imagen en este dispositivo.', photoReady: 'Imagen lista:', saveImage: 'Guardar imagen'
  }
};

export const LANG_NAMES = { pt: 'Português', en: 'English', es: 'Español' };

export function detectLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && UI[q]) return q;
  try { const s = localStorage.getItem('horizon-lang'); if (s && UI[s]) return s; } catch (e) {}
  const n = (navigator.languages?.[0] || navigator.language || 'pt').slice(0, 2).toLowerCase();
  return UI[n] ? n : 'en';
}
