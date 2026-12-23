// Textos do sistema solar. Valores aproximados, baseados nas fichas planetárias da NASA (NSSDC).
const pt = {
  'sistema-solar': {
    name: 'Sistema Solar', type: 'Nosso endereço no cosmos',
    intro: 'Uma estrela, oito planetas e uma infinidade de luas, asteroides e cometas. Toque em qualquer mundo para viajar até ele.',
    how: [
      'Há cerca de 4,6 bilhões de anos, uma nuvem de gás e poeira colapsou. Quase tudo caiu no centro e virou o Sol; o que restou formou um disco girando ao redor.',
      'Perto do Sol, o calor só deixou rocha e metal em estado sólido: nasceram Mercúrio, Vênus, Terra e Marte. Mais longe, onde havia gelo, cresceram os <b>gigantes</b>.',
      'Quanto mais longe do Sol, mais lenta é a órbita. Nesta cena, a proporção entre os períodos é a real: Netuno mal se mexe enquanto Mercúrio dá centenas de voltas.',
      'Os planetas começam perto da posição que ocupam hoje ao redor do Sol. Tamanhos e distâncias foram comprimidos: em escala real, eles seriam pontos invisíveis.'
    ],
    numbers: [['Idade', 'cerca de 4,6 bilhões de anos'], ['Massa concentrada no Sol', 'cerca de 99,8%'], ['Distância da Terra ao Sol', 'cerca de 150 milhões de km (1 UA)'], ['Distância de Netuno ao Sol', 'cerca de 30 UA'], ['Luz do Sol até Netuno', 'cerca de 4 horas']],
    facts: [
      'Se o Sol fosse uma bola de 1 metro, a Terra teria cerca de 9 milímetros e estaria a pouco mais de 100 metros dele.',
      'Júpiter tem mais massa que todos os outros planetas somados, cerca de duas vezes e meia.',
      'O cinturão de asteroides é quase todo vazio. Sondas o atravessam sem precisar desviar.',
      'Plutão foi reclassificado como planeta-anão em 2006 pela União Astronômica Internacional.'
    ],
    spots: { belt: ['Cinturão de asteroides', 'Restos rochosos da formação do Sistema Solar, entre as órbitas de Marte e Júpiter. Somados, têm cerca de 3% da massa da Lua.'] }
  },
  'sol': {
    name: 'Sol', type: 'Estrela anã amarela',
    intro: 'A estrela que sustenta tudo por aqui: uma esfera de plasma onde caberiam cerca de 1,3 milhão de Terras.',
    how: [
      'No núcleo, a cerca de 15 milhões de graus, o hidrogênio se funde em hélio. A cada segundo, uns 4 milhões de toneladas de matéria viram energia.',
      'Essa energia leva muitos milhares de anos para atravessar o interior denso. Depois de sair, a luz chega à Terra em pouco mais de 8 minutos.',
      'A superfície ferve. Cada grão brilhante, a <b>granulação</b>, é uma bolha de gás quente do tamanho de um país continental, que sobe, esfria e afunda.',
      'Campos magnéticos retorcidos criam manchas, erupções e a coroa. A atividade sobe e desce num ciclo de cerca de 11 anos.'
    ],
    numbers: [['Diâmetro', 'cerca de 1,39 milhão de km (109 Terras)'], ['Temperatura da superfície', 'cerca de 5.500 °C'], ['Temperatura do núcleo', 'cerca de 15 milhões de °C'], ['Massa', 'cerca de 333 mil Terras'], ['Tempo de vida restante', 'cerca de 5 bilhões de anos']],
    facts: [
      'Visto do espaço, o Sol é branco. O tom alaranjado desta cena é uma escolha artística, como nas imagens feitas com filtros.',
      'A coroa passa de 1 milhão de graus, muito mais quente que a superfície. O motivo exato ainda é estudado.',
      'Em 2024, a sonda Parker, da NASA, passou a cerca de 6 milhões de km da superfície do Sol, um recorde.',
      'As manchas parecem escuras só por contraste: têm cerca de 3.500 °C.'
    ],
    spots: { surface: ['Fotosfera', 'A camada visível do Sol. As manchas escuras são regiões mais frias, onde o campo magnético freia a subida do calor.'], corona: ['Coroa', 'A atmosfera externa, rarefeita e quentíssima. Da Terra, só dá para vê-la a olho nu durante um eclipse total.'], core: ['Núcleo', 'Lá no centro, a fusão nuclear transforma hidrogênio em hélio e produz toda a energia do Sol.'] }
  },
  'mercurio': {
    name: 'Mercúrio', type: 'Planeta rochoso',
    intro: 'O menor planeta e o mais próximo do Sol: um mundo cinzento, coberto de crateras e quase sem atmosfera.',
    how: [
      'Sem ar para guardar calor, Mercúrio vive extremos. O lado iluminado passa de 400 °C e a noite cai a cerca de 180 °C negativos.',
      'Ele gira devagar: três voltas em torno de si a cada duas voltas ao redor do Sol. O resultado é que um dia inteiro, de um nascer do Sol ao outro, dura dois anos de lá.',
      'O núcleo de ferro é enorme e ocupa cerca de 85% do raio do planeta. Uma hipótese é que uma colisão antiga tenha arrancado boa parte da rocha externa.'
    ],
    numbers: [['Diâmetro', 'cerca de 4.880 km'], ['Ano', '88 dias terrestres'], ['Dia solar', 'cerca de 176 dias terrestres'], ['Temperatura', 'de cerca de −180 °C a 430 °C'], ['Luas', 'nenhuma']],
    facts: [
      'Mesmo sendo o mais próximo do Sol, não é o planeta mais quente. Esse título é de Vênus.',
      'Há gelo de água em crateras polares que nunca recebem luz do Sol.',
      'A órbita de Mercúrio tem um desvio que a física de Newton não explicava por completo. A relatividade geral de Einstein resolveu a conta em 1915.'
    ],
    spots: { day: ['Lado do dia', 'Sem atmosfera para filtrar a luz, a superfície chega a cerca de 430 °C.'], night: ['Lado da noite', 'O calor escapa direto para o espaço e a temperatura despenca para cerca de −180 °C.'], craters: ['Crateras', 'Bilhões de anos de impactos preservados. Sem vento nem chuva, quase nada as apaga.'] }
  },
  'venus': {
    name: 'Vênus', type: 'Planeta rochoso',
    intro: 'Quase do tamanho da Terra, mas com um efeito estufa descontrolado: é o planeta mais quente do Sistema Solar.',
    how: [
      'A atmosfera densa de gás carbônico prende o calor. A superfície fica em torno de 465 °C, de dia ou de noite, quente o bastante para derreter chumbo.',
      'O que se vê do espaço são <b>nuvens de ácido sulfúrico</b>, que refletem boa parte da luz do Sol. Por isso Vênus brilha tanto no nosso céu.',
      'Vênus gira ao contrário da maioria dos planetas e muito devagar: uma volta em torno de si demora mais que uma volta ao redor do Sol.'
    ],
    numbers: [['Diâmetro', 'cerca de 12.100 km'], ['Ano', 'cerca de 225 dias terrestres'], ['Rotação', 'cerca de 243 dias, no sentido inverso'], ['Temperatura da superfície', 'cerca de 465 °C'], ['Pressão na superfície', 'cerca de 90 vezes a da Terra']],
    facts: [
      'Lá, o Sol nasceria no oeste e se poria no leste.',
      'As sondas soviéticas Venera pousaram em Vênus e enviaram imagens. A que mais durou resistiu por cerca de duas horas.',
      'As nuvens dão a volta no planeta em cerca de quatro dias, muito mais rápido que o próprio chão.',
      'O relevo foi mapeado por radar, principalmente pela sonda Magellan, nos anos 1990.'
    ],
    spots: { clouds: ['Nuvens de ácido', 'Uma camada contínua de nuvens de ácido sulfúrico esconde a superfície por completo.'], axis: ['Rotação invertida', 'O eixo está praticamente de cabeça para baixo: visto do norte do Sistema Solar, Vênus gira no sentido horário.'], surface: ['Superfície oculta', 'Lá embaixo há planícies de lava e vulcões. Dados da Magellan reanalisados em 2023 indicaram atividade vulcânica recente.'] }
  },
  'terra': {
    name: 'Terra', type: 'Planeta rochoso',
    intro: 'O único lugar do Universo onde sabemos que existe vida. Oceanos cobrem cerca de 71% da superfície.',
    how: [
      'A Terra está na distância certa para ter água líquida na superfície. A atmosfera ajuda, segurando parte do calor do Sol.',
      'O eixo inclinado em 23,4° cria as <b>estações do ano</b>: ora um hemisfério recebe mais luz direta, ora o outro.',
      'O núcleo externo de ferro líquido gera um campo magnético que desvia boa parte do vento solar. As auroras são o brilho desse encontro.',
      'A crosta é dividida em placas que se movem alguns centímetros por ano, erguendo montanhas e reciclando o fundo do mar.'
    ],
    numbers: [['Diâmetro no equador', 'cerca de 12.756 km'], ['Ano', 'cerca de 365,25 dias'], ['Distância do Sol', 'cerca de 150 milhões de km'], ['Temperatura média', 'cerca de 15 °C'], ['Luas', '1']],
    facts: [
      'É o planeta mais denso do Sistema Solar.',
      'A Lua se afasta de nós cerca de 3,8 cm por ano, medida feita com lasers refletidos em espelhos deixados pelas missões Apollo.',
      'A atmosfera é finíssima: três quartos do ar estão nos primeiros 11 km, aproximadamente.',
      'A foto "Pálido Ponto Azul", da Voyager 1, mostra a Terra em 1990, a cerca de 6 bilhões de km.'
    ],
    spots: { air: ['Atmosfera', 'A linha azul na borda é o ar espalhando a luz do Sol. É só isso que nos separa do vácuo.'], brazil: ['Brasil', 'A Amazônia, a maior floresta tropical do mundo, aparece até de muito longe.'], cities: ['Luzes das cidades', 'No lado noturno, as luzes revelam onde as pessoas vivem.'], moon: ['Lua', 'Fica a cerca de 384 mil km, uns 30 diâmetros da Terra. Aqui ela está bem mais perto do que na realidade.'] }
  },
  'marte': {
    name: 'Marte', type: 'Planeta rochoso',
    intro: 'Um deserto gelado, avermelhado pela ferrugem, com o maior vulcão conhecido do Sistema Solar e sinais de rios antigos.',
    how: [
      'A cor vem de <b>óxidos de ferro</b>, a mesma família da ferrugem, espalhados pela poeira que cobre quase tudo.',
      'Bilhões de anos atrás, Marte teve rios e lagos. Sem campo magnético global, perdeu grande parte da atmosfera para o espaço e secou.',
      'O ar que sobrou é fino, quase todo gás carbônico, com menos de 1% da pressão da Terra. Mesmo assim, há tempestades de poeira que encobrem o planeta inteiro.'
    ],
    numbers: [['Diâmetro', 'cerca de 6.790 km'], ['Ano', 'cerca de 687 dias terrestres'], ['Dia solar', 'cerca de 24 h 40 min'], ['Temperatura média', 'cerca de −65 °C'], ['Luas', '2, Fobos e Deimos']],
    facts: [
      'O pôr do sol em Marte é azulado, porque a poeira fina espalha a luz de um jeito diferente do nosso ar.',
      'O helicóptero Ingenuity fez ali, em 2021, o primeiro voo motorizado e controlado em outro planeta.',
      'Fobos está se aproximando aos poucos e deve se despedaçar ou cair em Marte em dezenas de milhões de anos.'
    ],
    spots: { olympus: ['Monte Olimpo', 'Vulcão com cerca de 22 km de altura, mais que o dobro do Everest, e uns 600 km de largura.'], valles: ['Valles Marineris', 'Um sistema de cânions com cerca de 4.000 km de extensão e até 7 km de profundidade.'], cap: ['Calota polar', 'Gelo de água, coberto no inverno por uma camada de gás carbônico congelado, o gelo-seco.'] }
  },
  'jupiter': {
    name: 'Júpiter', type: 'Gigante gasoso',
    intro: 'O maior planeta do Sistema Solar: uma bola de hidrogênio e hélio com tempestades maiores que a Terra.',
    how: [
      'Não há chão onde pisar. O gás fica cada vez mais denso com a profundidade, até o hidrogênio virar líquido e se comportar como metal.',
      'As faixas claras e escuras são nuvens de amônia e outros compostos, esticadas por ventos que sopram em sentidos opostos.',
      'Júpiter gira em menos de 10 horas, o dia mais curto entre os planetas. Essa rotação o deixa visivelmente achatado nos polos.'
    ],
    numbers: [['Diâmetro no equador', 'cerca de 143.000 km (11 Terras)'], ['Massa', 'cerca de 318 Terras'], ['Ano', 'cerca de 11,9 anos terrestres'], ['Dia', 'cerca de 9 h 56 min'], ['Luas conhecidas', 'mais de 95, e o número segue crescendo']],
    facts: [
      'Em 1610, Galileu viu quatro luas girando em torno de Júpiter, prova de que nem tudo orbitava a Terra.',
      'Europa, uma dessas luas, deve esconder um oceano salgado sob o gelo. A sonda Europa Clipper foi lançada em 2024 para investigá-la.',
      'Júpiter também tem anéis, tão tênues que só foram descobertos em 1979, pela Voyager 1.',
      'Ganimedes é a maior lua do Sistema Solar, maior que o planeta Mercúrio.'
    ],
    spots: { spot: ['Grande Mancha Vermelha', 'Uma tempestade maior que a Terra, observada há pelo menos 150 anos e que vem encolhendo.'], bands: ['Faixas de nuvens', 'Correntes de vento em sentidos opostos, com velocidades que passam de 400 km/h.'], io: ['Io', 'O corpo com mais vulcões ativos do Sistema Solar, amassado pelas marés de Júpiter.'] }
  },
  'saturno': {
    name: 'Saturno', type: 'Gigante gasoso',
    intro: 'O planeta dos anéis: trilhões de pedaços de gelo girando num disco imenso e incrivelmente fino.',
    how: [
      'Os anéis são feitos quase só de <b>gelo de água</b>, em pedaços que vão de grãos de poeira a blocos do tamanho de casas.',
      'Eles se estendem por cerca de 280 mil km de ponta a ponta, mas na maior parte têm só uns 10 metros de espessura.',
      'A gravidade das luas esculpe falhas e ondas nos anéis. A maior delas, a Divisão de Cassini, é aberta principalmente pela lua Mimas.',
      'Saturno é menos denso que a água, em média, e gira tão rápido que é o planeta mais achatado de todos.'
    ],
    numbers: [['Diâmetro no equador', 'cerca de 120.500 km'], ['Massa', 'cerca de 95 Terras'], ['Ano', 'cerca de 29,4 anos terrestres'], ['Dia', 'cerca de 10,7 horas'], ['Luas conhecidas', 'mais de 270']],
    facts: [
      'Em 2025, a confirmação de 128 novas luas deixou Saturno com folga na liderança do Sistema Solar.',
      'A lua Encélado lança jatos de água de um oceano sob o gelo. A sonda Cassini atravessou esses jatos.',
      'A cada 15 anos, mais ou menos, os anéis ficam de perfil para a Terra e quase somem. Aconteceu em 2025.',
      'Os anéis podem ser bem mais jovens que o planeta, mas a idade ainda é debatida.'
    ],
    spots: { ring: ['Anel B', 'O mais largo, denso e brilhante. Repare na sombra que o planeta projeta sobre ele.'], cassini: ['Divisão de Cassini', 'Uma faixa quase vazia, com cerca de 4.800 km de largura.'], hexagon: ['Hexágono polar', 'No polo norte, uma corrente de ar forma um hexágono maior que a Terra em largura. Foi vista pela primeira vez nas imagens das Voyager.'], titan: ['Titã', 'Maior que Mercúrio, tem atmosfera densa e lagos de metano líquido. A missão Dragonfly, da NASA, pretende voar por lá.'] }
  },
  'urano': {
    name: 'Urano', type: 'Gigante de gelo',
    intro: 'Um mundo azul-esverdeado que gira deitado, como se rolasse ao redor do Sol.',
    how: [
      'O eixo de Urano é inclinado em cerca de 98°. A explicação mais aceita é uma colisão com um corpo do tamanho da Terra, ou maior, no início do Sistema Solar.',
      'Por causa disso, cada polo passa cerca de 42 anos de luz contínua, seguidos de 42 anos de escuridão.',
      'O <b>metano</b> da atmosfera absorve a luz vermelha e devolve o azul-esverdeado. Por baixo, há um manto quente e denso de água, amônia e metano.'
    ],
    numbers: [['Diâmetro no equador', 'cerca de 51.100 km (4 Terras)'], ['Ano', 'cerca de 84 anos terrestres'], ['Dia', 'cerca de 17 horas'], ['Temperatura', 'cerca de −195 °C no topo das nuvens'], ['Luas conhecidas', 'pelo menos 28']],
    facts: [
      'Foi o primeiro planeta descoberto com telescópio, por William Herschel, em 1781.',
      'Só uma sonda passou por lá: a Voyager 2, em 1986.',
      'As luas de Urano têm nomes de personagens de Shakespeare e de Alexander Pope, como Titânia, Oberon e Ariel.',
      'Em 2025, o telescópio James Webb revelou uma possível nova lua, com cerca de 10 km.'
    ],
    spots: { axis: ['Polo norte', 'O eixo é tão tombado que o polo fica quase apontado para o Sol em parte da órbita.'], rings: ['Anéis', 'Treze anéis conhecidos, estreitos e escuros. Foram descobertos em 1977. Aqui estão mais visíveis do que na realidade.'], methane: ['Névoa de metano', 'Uma camada de névoa deixa o planeta com aparência lisa, quase sem detalhes.'] }
  },
  'netuno': {
    name: 'Netuno', type: 'Gigante de gelo',
    intro: 'O planeta mais distante do Sol: frio, escuro e varrido pelos ventos mais rápidos do Sistema Solar.',
    how: [
      'Netuno foi encontrado com matemática. Desvios na órbita de Urano indicaram onde procurar, e ele foi avistado em 1846, bem perto do ponto calculado.',
      'Ele irradia mais que o dobro da energia que recebe do Sol. Esse calor interno ajuda a mover a atmosfera.',
      'Tempestades escuras aparecem e somem em poucos anos. A Grande Mancha Escura, vista pela Voyager 2 em 1989, já não estava lá em 1994.'
    ],
    numbers: [['Diâmetro no equador', 'cerca de 49.500 km'], ['Distância do Sol', 'cerca de 4,5 bilhões de km'], ['Ano', 'cerca de 165 anos terrestres'], ['Ventos', 'até cerca de 2.000 km/h'], ['Luas conhecidas', 'pelo menos 16']],
    facts: [
      'Um estudo de 2024 mostrou que Netuno é bem mais pálido do que nas fotos famosas, com uma cor parecida com a de Urano. O azul forte vinha do realce de contraste. Aqui, usamos um azul intermediário.',
      'Desde que foi descoberto, Netuno completou só uma volta ao redor do Sol, em 2011.',
      'No meio-dia de Netuno, a luz do Sol é cerca de 900 vezes mais fraca que na Terra.'
    ],
    spots: { storm: ['Grande Mancha Escura', 'Uma tempestade do tamanho da Terra, registrada pela Voyager 2 em 1989. Já desapareceu, mas outras surgiram depois.'], wind: ['Ventos supersônicos', 'Chegam a cerca de 2.000 km/h, os mais rápidos já medidos num planeta do Sistema Solar.'], triton: ['Tritão', 'Orbita no sentido contrário ao da rotação de Netuno, sinal de que foi capturada. Tem gêiseres de nitrogênio.'] }
  }
};

const en = {
  'sistema-solar': {
    name: 'Solar System', type: 'Our address in the cosmos',
    intro: 'One star, eight planets and countless moons, asteroids and comets. Tap any world to travel there.',
    how: [
      'About 4.6 billion years ago, a cloud of gas and dust collapsed. Almost everything fell to the center and became the Sun; the leftovers formed a disk spinning around it.',
      'Close to the Sun, heat left only rock and metal solid: Mercury, Venus, Earth and Mars were born. Farther out, where ice could survive, the <b>giants</b> grew.',
      'The farther from the Sun, the slower the orbit. In this scene the ratio between orbital periods is real: Neptune barely moves while Mercury goes around hundreds of times.',
      'The planets start near the position they hold around the Sun today. Sizes and distances are compressed: at true scale they would be invisible specks.'
    ],
    numbers: [['Age', 'about 4.6 billion years'], ['Mass held by the Sun', 'about 99.8%'], ['Earth to Sun', 'about 150 million km (1 AU)'], ['Neptune to Sun', 'about 30 AU'], ['Sunlight to Neptune', 'about 4 hours']],
    facts: [
      'If the Sun were a ball 1 meter wide, Earth would be about 9 millimeters across and a little over 100 meters away.',
      'Jupiter is about two and a half times more massive than all the other planets combined.',
      'The asteroid belt is almost entirely empty. Spacecraft cross it without having to dodge anything.',
      'Pluto was reclassified as a dwarf planet in 2006 by the International Astronomical Union.'
    ],
    spots: { belt: ['Asteroid belt', 'Rocky leftovers from the formation of the Solar System, between the orbits of Mars and Jupiter. Together they hold about 3% of the Moon’s mass.'] }
  },
  'sol': {
    name: 'Sun', type: 'Yellow dwarf star',
    intro: 'The star that keeps everything going here: a sphere of plasma that could hold about 1.3 million Earths.',
    how: [
      'In the core, at about 15 million degrees, hydrogen fuses into helium. Every second, some 4 million tonnes of matter become energy.',
      'That energy takes many thousands of years to cross the dense interior. Once out, light reaches Earth in just over 8 minutes.',
      'The surface boils. Each bright grain, called <b>granulation</b>, is a bubble of hot gas the size of a very large country that rises, cools and sinks.',
      'Twisted magnetic fields create sunspots, flares and the corona. Activity rises and falls in a cycle of about 11 years.'
    ],
    numbers: [['Diameter', 'about 1.39 million km (109 Earths)'], ['Surface temperature', 'about 5,500 °C'], ['Core temperature', 'about 15 million °C'], ['Mass', 'about 333,000 Earths'], ['Remaining lifetime', 'about 5 billion years']],
    facts: [
      'Seen from space, the Sun is white. The orange tone in this scene is an artistic choice, as in images taken through filters.',
      'The corona exceeds 1 million degrees, far hotter than the surface. Exactly why is still being studied.',
      'In 2024, NASA’s Parker Solar Probe passed about 6 million km from the Sun’s surface, a record.',
      'Sunspots only look dark by contrast: they are at about 3,500 °C.'
    ],
    spots: { surface: ['Photosphere', 'The visible layer of the Sun. Dark spots are cooler regions where magnetic fields slow the rise of heat.'], corona: ['Corona', 'The thin, extremely hot outer atmosphere. From Earth it is only visible to the naked eye during a total eclipse.'], core: ['Core', 'Deep in the center, nuclear fusion turns hydrogen into helium and produces all of the Sun’s energy.'] }
  },
  'mercurio': {
    name: 'Mercury', type: 'Rocky planet',
    intro: 'The smallest planet and the closest to the Sun: a gray, cratered world with almost no atmosphere.',
    how: [
      'With no air to hold heat, Mercury lives in extremes. The sunlit side tops 400 °C and night drops to about 180 °C below zero.',
      'It spins slowly: three turns for every two trips around the Sun. As a result, a full day, from one sunrise to the next, lasts two of its years.',
      'Its iron core is huge, reaching about 85% of the planet’s radius. One idea is that an ancient collision stripped away much of the outer rock.'
    ],
    numbers: [['Diameter', 'about 4,880 km'], ['Year', '88 Earth days'], ['Solar day', 'about 176 Earth days'], ['Temperature', 'from about −180 °C to 430 °C'], ['Moons', 'none']],
    facts: [
      'Despite being closest to the Sun, it is not the hottest planet. That title belongs to Venus.',
      'There is water ice in polar craters that never see sunlight.',
      'Mercury’s orbit has a drift that Newton’s physics could not fully explain. Einstein’s general relativity solved it in 1915.'
    ],
    spots: { day: ['Day side', 'With no atmosphere to filter the light, the surface reaches about 430 °C.'], night: ['Night side', 'Heat escapes straight into space and the temperature plunges to about −180 °C.'], craters: ['Craters', 'Billions of years of impacts, preserved. With no wind or rain, almost nothing erases them.'] }
  },
  'venus': {
    name: 'Venus', type: 'Rocky planet',
    intro: 'Nearly the size of Earth but with a runaway greenhouse effect: the hottest planet in the Solar System.',
    how: [
      'Its dense carbon dioxide atmosphere traps heat. The surface stays around 465 °C, day or night, hot enough to melt lead.',
      'What we see from space are <b>sulfuric acid clouds</b> that reflect much of the sunlight. That is why Venus shines so brightly in our sky.',
      'Venus spins the opposite way from most planets, and very slowly: one rotation takes longer than one trip around the Sun.'
    ],
    numbers: [['Diameter', 'about 12,100 km'], ['Year', 'about 225 Earth days'], ['Rotation', 'about 243 days, backwards'], ['Surface temperature', 'about 465 °C'], ['Surface pressure', 'about 90 times Earth’s']],
    facts: [
      'There, the Sun would rise in the west and set in the east.',
      'The Soviet Venera probes landed on Venus and sent back images. The longest-lived one survived for about two hours.',
      'The clouds circle the planet in about four days, much faster than the ground below.',
      'Its terrain was mapped by radar, mainly by the Magellan probe in the 1990s.'
    ],
    spots: { clouds: ['Acid clouds', 'An unbroken layer of sulfuric acid clouds completely hides the surface.'], axis: ['Backwards spin', 'The axis is practically upside down: seen from the north of the Solar System, Venus spins clockwise.'], surface: ['Hidden surface', 'Below lie lava plains and volcanoes. Magellan data reanalyzed in 2023 pointed to recent volcanic activity.'] }
  },
  'terra': {
    name: 'Earth', type: 'Rocky planet',
    intro: 'The only place in the Universe where we know life exists. Oceans cover about 71% of the surface.',
    how: [
      'Earth is at the right distance for liquid water on its surface. The atmosphere helps by holding in some of the Sun’s heat.',
      'Its axis, tilted by 23.4°, creates the <b>seasons</b>: first one hemisphere gets more direct light, then the other.',
      'The liquid iron outer core generates a magnetic field that deflects much of the solar wind. Auroras are the glow of that encounter.',
      'The crust is split into plates that move a few centimeters per year, raising mountains and recycling the sea floor.'
    ],
    numbers: [['Equatorial diameter', 'about 12,756 km'], ['Year', 'about 365.25 days'], ['Distance from the Sun', 'about 150 million km'], ['Average temperature', 'about 15 °C'], ['Moons', '1']],
    facts: [
      'It is the densest planet in the Solar System.',
      'The Moon drifts away from us by about 3.8 cm per year, measured with lasers bounced off mirrors left by the Apollo missions.',
      'The atmosphere is remarkably thin: three quarters of the air lies within roughly the first 11 km.',
      'The "Pale Blue Dot" photo by Voyager 1 shows Earth in 1990 from about 6 billion km away.'
    ],
    spots: { air: ['Atmosphere', 'The blue line at the edge is air scattering sunlight. It is all that separates us from the vacuum.'], brazil: ['Brazil', 'The Amazon, the largest tropical rainforest in the world, can be seen from very far away.'], cities: ['City lights', 'On the night side, lights reveal where people live.'], moon: ['Moon', 'It is about 384,000 km away, some 30 Earth diameters. Here it is much closer than in reality.'] }
  },
  'marte': {
    name: 'Mars', type: 'Rocky planet',
    intro: 'A frozen desert reddened by rust, with the largest known volcano in the Solar System and traces of ancient rivers.',
    how: [
      'The color comes from <b>iron oxides</b>, the same family as rust, spread through the dust that covers almost everything.',
      'Billions of years ago, Mars had rivers and lakes. Without a global magnetic field, it lost much of its atmosphere to space and dried out.',
      'The remaining air is thin, almost all carbon dioxide, with less than 1% of Earth’s pressure. Even so, dust storms can engulf the entire planet.'
    ],
    numbers: [['Diameter', 'about 6,790 km'], ['Year', 'about 687 Earth days'], ['Solar day', 'about 24 h 40 min'], ['Average temperature', 'about −65 °C'], ['Moons', '2, Phobos and Deimos']],
    facts: [
      'Sunsets on Mars are bluish, because fine dust scatters light differently from our air.',
      'In 2021 the Ingenuity helicopter made the first powered, controlled flight on another planet.',
      'Phobos is slowly getting closer and should break apart or crash into Mars in tens of millions of years.'
    ],
    spots: { olympus: ['Olympus Mons', 'A volcano about 22 km high, more than twice Everest, and some 600 km wide.'], valles: ['Valles Marineris', 'A canyon system about 4,000 km long and up to 7 km deep.'], cap: ['Polar cap', 'Water ice, covered in winter by a layer of frozen carbon dioxide, or dry ice.'] }
  },
  'jupiter': {
    name: 'Jupiter', type: 'Gas giant',
    intro: 'The largest planet in the Solar System: a ball of hydrogen and helium with storms bigger than Earth.',
    how: [
      'There is no ground to stand on. The gas gets denser with depth until hydrogen turns liquid and behaves like a metal.',
      'The light and dark bands are clouds of ammonia and other compounds, stretched by winds blowing in opposite directions.',
      'Jupiter spins in under 10 hours, the shortest day of any planet. That rotation leaves it visibly flattened at the poles.'
    ],
    numbers: [['Equatorial diameter', 'about 143,000 km (11 Earths)'], ['Mass', 'about 318 Earths'], ['Year', 'about 11.9 Earth years'], ['Day', 'about 9 h 56 min'], ['Known moons', 'more than 95, and still counting']],
    facts: [
      'In 1610, Galileo saw four moons circling Jupiter, proof that not everything orbited Earth.',
      'Europa, one of those moons, probably hides a salty ocean under its ice. The Europa Clipper probe launched in 2024 to investigate it.',
      'Jupiter has rings too, so faint they were only discovered in 1979, by Voyager 1.',
      'Ganymede is the largest moon in the Solar System, bigger than the planet Mercury.'
    ],
    spots: { spot: ['Great Red Spot', 'A storm bigger than Earth, observed for at least 150 years and steadily shrinking.'], bands: ['Cloud bands', 'Winds blowing in opposite directions at speeds above 400 km/h.'], io: ['Io', 'The most volcanically active body in the Solar System, kneaded by Jupiter’s tides.'] }
  },
  'saturno': {
    name: 'Saturn', type: 'Gas giant',
    intro: 'The ringed planet: trillions of chunks of ice spinning in an immense and incredibly thin disk.',
    how: [
      'The rings are almost pure <b>water ice</b>, in pieces ranging from dust grains to house-sized blocks.',
      'They stretch about 280,000 km from edge to edge, yet most of them are only around 10 meters thick.',
      'The gravity of moons carves gaps and waves in the rings. The largest, the Cassini Division, is kept open mainly by the moon Mimas.',
      'Saturn is, on average, less dense than water, and spins so fast that it is the most flattened planet of all.'
    ],
    numbers: [['Equatorial diameter', 'about 120,500 km'], ['Mass', 'about 95 Earths'], ['Year', 'about 29.4 Earth years'], ['Day', 'about 10.7 hours'], ['Known moons', 'more than 270']],
    facts: [
      'In 2025, the confirmation of 128 new moons put Saturn far ahead of every other planet.',
      'The moon Enceladus sprays jets of water from an ocean under its ice. The Cassini probe flew through them.',
      'Roughly every 15 years the rings turn edge-on to Earth and nearly vanish. It happened in 2025.',
      'The rings may be much younger than the planet, but their age is still debated.'
    ],
    spots: { ring: ['B ring', 'The widest, densest and brightest one. Notice the shadow the planet casts on it.'], cassini: ['Cassini Division', 'A nearly empty gap about 4,800 km wide.'], hexagon: ['Polar hexagon', 'At the north pole, a jet stream forms a hexagon wider than Earth. It was first seen in Voyager images.'], titan: ['Titan', 'Larger than Mercury, with a dense atmosphere and lakes of liquid methane. NASA’s Dragonfly mission plans to fly there.'] }
  },
  'urano': {
    name: 'Uranus', type: 'Ice giant',
    intro: 'A blue-green world that spins on its side, as if rolling around the Sun.',
    how: [
      'Uranus’s axis is tilted by about 98°. The leading explanation is a collision with a body the size of Earth, or larger, early in the Solar System.',
      'Because of that, each pole gets about 42 years of continuous light followed by 42 years of darkness.',
      '<b>Methane</b> in the atmosphere absorbs red light and gives back blue-green. Below lies a hot, dense mantle of water, ammonia and methane.'
    ],
    numbers: [['Equatorial diameter', 'about 51,100 km (4 Earths)'], ['Year', 'about 84 Earth years'], ['Day', 'about 17 hours'], ['Temperature', 'about −195 °C at the cloud tops'], ['Known moons', 'at least 28']],
    facts: [
      'It was the first planet discovered with a telescope, by William Herschel in 1781.',
      'Only one spacecraft has visited: Voyager 2, in 1986.',
      'Uranus’s moons are named after characters from Shakespeare and Alexander Pope, such as Titania, Oberon and Ariel.',
      'In 2025 the James Webb telescope revealed a possible new moon about 10 km across.'
    ],
    spots: { axis: ['North pole', 'The axis is so tipped over that the pole points almost at the Sun for part of the orbit.'], rings: ['Rings', 'Thirteen known rings, narrow and dark, first discovered in 1977. Here they are more visible than in reality.'], methane: ['Methane haze', 'A layer of haze gives the planet a smooth look with almost no detail.'] }
  },
  'netuno': {
    name: 'Neptune', type: 'Ice giant',
    intro: 'The farthest planet from the Sun: cold, dark and swept by the fastest winds in the Solar System.',
    how: [
      'Neptune was found with mathematics. Deviations in Uranus’s orbit showed where to look, and it was spotted in 1846 very close to the calculated position.',
      'It radiates more than twice the energy it receives from the Sun. That internal heat helps drive its atmosphere.',
      'Dark storms appear and vanish within a few years. The Great Dark Spot seen by Voyager 2 in 1989 was gone by 1994.'
    ],
    numbers: [['Equatorial diameter', 'about 49,500 km'], ['Distance from the Sun', 'about 4.5 billion km'], ['Year', 'about 165 Earth years'], ['Winds', 'up to about 2,000 km/h'], ['Known moons', 'at least 16']],
    facts: [
      'A 2024 study showed Neptune is much paler than in the famous photos, with a color similar to Uranus. The deep blue came from contrast enhancement. Here we use an in-between blue.',
      'Since its discovery, Neptune has completed only one trip around the Sun, in 2011.',
      'At noon on Neptune, sunlight is about 900 times weaker than on Earth.'
    ],
    spots: { storm: ['Great Dark Spot', 'An Earth-sized storm recorded by Voyager 2 in 1989. It has since vanished, but others have appeared.'], wind: ['Supersonic winds', 'They reach about 2,000 km/h, the fastest ever measured on a Solar System planet.'], triton: ['Triton', 'It orbits against Neptune’s rotation, a sign that it was captured. It has nitrogen geysers.'] }
  }
};

const es = {
  'sistema-solar': {
    name: 'Sistema Solar', type: 'Nuestra dirección en el cosmos',
    intro: 'Una estrella, ocho planetas y una infinidad de lunas, asteroides y cometas. Toca cualquier mundo para viajar hasta él.',
    how: [
      'Hace unos 4.600 millones de años, una nube de gas y polvo colapsó. Casi todo cayó al centro y se convirtió en el Sol; lo que quedó formó un disco girando a su alrededor.',
      'Cerca del Sol, el calor solo dejó roca y metal en estado sólido: nacieron Mercurio, Venus, la Tierra y Marte. Más lejos, donde había hielo, crecieron los <b>gigantes</b>.',
      'Cuanto más lejos del Sol, más lenta es la órbita. En esta escena, la proporción entre los períodos es la real: Neptuno apenas se mueve mientras Mercurio da cientos de vueltas.',
      'Los planetas empiezan cerca de la posición que ocupan hoy alrededor del Sol. Los tamaños y las distancias están comprimidos: a escala real serían puntos invisibles.'
    ],
    numbers: [['Edad', 'unos 4.600 millones de años'], ['Masa concentrada en el Sol', 'cerca del 99,8%'], ['Distancia de la Tierra al Sol', 'unos 150 millones de km (1 UA)'], ['Distancia de Neptuno al Sol', 'unas 30 UA'], ['Luz del Sol hasta Neptuno', 'unas 4 horas']],
    facts: [
      'Si el Sol fuera una bola de 1 metro, la Tierra mediría unos 9 milímetros y estaría a poco más de 100 metros.',
      'Júpiter tiene más masa que todos los demás planetas juntos, unas dos veces y media.',
      'El cinturón de asteroides está casi vacío. Las sondas lo cruzan sin tener que esquivar nada.',
      'Plutón fue reclasificado como planeta enano en 2006 por la Unión Astronómica Internacional.'
    ],
    spots: { belt: ['Cinturón de asteroides', 'Restos rocosos de la formación del Sistema Solar, entre las órbitas de Marte y Júpiter. Juntos suman cerca del 3% de la masa de la Luna.'] }
  },
  'sol': {
    name: 'Sol', type: 'Estrella enana amarilla',
    intro: 'La estrella que lo sostiene todo aquí: una esfera de plasma donde cabrían cerca de 1,3 millones de Tierras.',
    how: [
      'En el núcleo, a unos 15 millones de grados, el hidrógeno se fusiona en helio. Cada segundo, unos 4 millones de toneladas de materia se convierten en energía.',
      'Esa energía tarda muchos miles de años en atravesar el interior denso. Una vez fuera, la luz llega a la Tierra en poco más de 8 minutos.',
      'La superficie hierve. Cada grano brillante, la <b>granulación</b>, es una burbuja de gas caliente del tamaño de un país enorme, que sube, se enfría y se hunde.',
      'Campos magnéticos retorcidos crean manchas, erupciones y la corona. La actividad sube y baja en un ciclo de unos 11 años.'
    ],
    numbers: [['Diámetro', 'unos 1,39 millones de km (109 Tierras)'], ['Temperatura de la superficie', 'unos 5.500 °C'], ['Temperatura del núcleo', 'unos 15 millones de °C'], ['Masa', 'unas 333 mil Tierras'], ['Vida restante', 'unos 5.000 millones de años']],
    facts: [
      'Visto desde el espacio, el Sol es blanco. El tono anaranjado de esta escena es una elección artística, como en las imágenes tomadas con filtros.',
      'La corona supera el millón de grados, mucho más que la superficie. El motivo exacto aún se estudia.',
      'En 2024, la sonda Parker de la NASA pasó a unos 6 millones de km de la superficie del Sol, un récord.',
      'Las manchas parecen oscuras solo por contraste: están a unos 3.500 °C.'
    ],
    spots: { surface: ['Fotosfera', 'La capa visible del Sol. Las manchas oscuras son regiones más frías, donde el campo magnético frena la subida del calor.'], corona: ['Corona', 'La atmósfera externa, tenue y calentísima. Desde la Tierra solo se ve a simple vista durante un eclipse total.'], core: ['Núcleo', 'En el centro, la fusión nuclear transforma hidrógeno en helio y produce toda la energía del Sol.'] }
  },
  'mercurio': {
    name: 'Mercurio', type: 'Planeta rocoso',
    intro: 'El planeta más pequeño y el más cercano al Sol: un mundo gris, cubierto de cráteres y casi sin atmósfera.',
    how: [
      'Sin aire que guarde el calor, Mercurio vive de extremos. El lado iluminado supera los 400 °C y la noche cae a unos 180 °C bajo cero.',
      'Gira despacio: tres vueltas sobre sí mismo por cada dos alrededor del Sol. Por eso, un día completo, de un amanecer al siguiente, dura dos de sus años.',
      'Su núcleo de hierro es enorme y ocupa cerca del 85% del radio del planeta. Una hipótesis es que una colisión antigua arrancó buena parte de la roca externa.'
    ],
    numbers: [['Diámetro', 'unos 4.880 km'], ['Año', '88 días terrestres'], ['Día solar', 'unos 176 días terrestres'], ['Temperatura', 'de unos −180 °C a 430 °C'], ['Lunas', 'ninguna']],
    facts: [
      'Aunque es el más cercano al Sol, no es el planeta más caliente. Ese título es de Venus.',
      'Hay hielo de agua en cráteres polares que nunca reciben luz del Sol.',
      'La órbita de Mercurio tiene un desvío que la física de Newton no explicaba del todo. La relatividad general de Einstein lo resolvió en 1915.'
    ],
    spots: { day: ['Lado del día', 'Sin atmósfera que filtre la luz, la superficie llega a unos 430 °C.'], night: ['Lado de la noche', 'El calor escapa directo al espacio y la temperatura se desploma hasta unos −180 °C.'], craters: ['Cráteres', 'Miles de millones de años de impactos conservados. Sin viento ni lluvia, casi nada los borra.'] }
  },
  'venus': {
    name: 'Venus', type: 'Planeta rocoso',
    intro: 'Casi del tamaño de la Tierra, pero con un efecto invernadero descontrolado: es el planeta más caliente del Sistema Solar.',
    how: [
      'Su densa atmósfera de dióxido de carbono atrapa el calor. La superficie ronda los 465 °C, de día o de noche, suficiente para fundir plomo.',
      'Lo que se ve desde el espacio son <b>nubes de ácido sulfúrico</b>, que reflejan buena parte de la luz del Sol. Por eso Venus brilla tanto en nuestro cielo.',
      'Venus gira al revés que la mayoría de los planetas y muy despacio: una rotación tarda más que una vuelta alrededor del Sol.'
    ],
    numbers: [['Diámetro', 'unos 12.100 km'], ['Año', 'unos 225 días terrestres'], ['Rotación', 'unos 243 días, en sentido inverso'], ['Temperatura de la superficie', 'unos 465 °C'], ['Presión en la superficie', 'unas 90 veces la de la Tierra']],
    facts: [
      'Allí, el Sol saldría por el oeste y se pondría por el este.',
      'Las sondas soviéticas Venera aterrizaron en Venus y enviaron imágenes. La que más duró resistió unas dos horas.',
      'Las nubes dan la vuelta al planeta en unos cuatro días, mucho más rápido que el suelo.',
      'El relieve fue cartografiado con radar, sobre todo por la sonda Magallanes, en los años 1990.'
    ],
    spots: { clouds: ['Nubes de ácido', 'Una capa continua de nubes de ácido sulfúrico oculta por completo la superficie.'], axis: ['Rotación invertida', 'El eje está prácticamente boca abajo: visto desde el norte del Sistema Solar, Venus gira en sentido horario.'], surface: ['Superficie oculta', 'Abajo hay llanuras de lava y volcanes. Datos de Magallanes reanalizados en 2023 indicaron actividad volcánica reciente.'] }
  },
  'terra': {
    name: 'Tierra', type: 'Planeta rocoso',
    intro: 'El único lugar del Universo donde sabemos que existe vida. Los océanos cubren cerca del 71% de la superficie.',
    how: [
      'La Tierra está a la distancia adecuada para tener agua líquida en la superficie. La atmósfera ayuda, reteniendo parte del calor del Sol.',
      'El eje inclinado 23,4° crea las <b>estaciones del año</b>: a veces un hemisferio recibe más luz directa, a veces el otro.',
      'El núcleo externo de hierro líquido genera un campo magnético que desvía buena parte del viento solar. Las auroras son el brillo de ese encuentro.',
      'La corteza está dividida en placas que se mueven unos centímetros al año, levantando montañas y reciclando el fondo del mar.'
    ],
    numbers: [['Diámetro en el ecuador', 'unos 12.756 km'], ['Año', 'unos 365,25 días'], ['Distancia al Sol', 'unos 150 millones de km'], ['Temperatura media', 'unos 15 °C'], ['Lunas', '1']],
    facts: [
      'Es el planeta más denso del Sistema Solar.',
      'La Luna se aleja de nosotros unos 3,8 cm al año, medidos con láseres reflejados en espejos que dejaron las misiones Apolo.',
      'La atmósfera es finísima: tres cuartas partes del aire están en los primeros 11 km, aproximadamente.',
      'La foto "Un punto azul pálido", de la Voyager 1, muestra la Tierra en 1990, a unos 6.000 millones de km.'
    ],
    spots: { air: ['Atmósfera', 'La línea azul del borde es el aire dispersando la luz del Sol. Es lo único que nos separa del vacío.'], brazil: ['Brasil', 'La Amazonia, la mayor selva tropical del mundo, se ve incluso desde muy lejos.'], cities: ['Luces de las ciudades', 'En el lado nocturno, las luces revelan dónde vive la gente.'], moon: ['Luna', 'Está a unos 384 mil km, unos 30 diámetros de la Tierra. Aquí está mucho más cerca que en la realidad.'] }
  },
  'marte': {
    name: 'Marte', type: 'Planeta rocoso',
    intro: 'Un desierto helado, enrojecido por el óxido, con el mayor volcán conocido del Sistema Solar y huellas de ríos antiguos.',
    how: [
      'El color viene de <b>óxidos de hierro</b>, la misma familia de la herrumbre, repartidos por el polvo que lo cubre casi todo.',
      'Hace miles de millones de años, Marte tuvo ríos y lagos. Sin campo magnético global, perdió gran parte de su atmósfera hacia el espacio y se secó.',
      'El aire que queda es tenue, casi todo dióxido de carbono, con menos del 1% de la presión de la Tierra. Aun así, hay tormentas de polvo que cubren el planeta entero.'
    ],
    numbers: [['Diámetro', 'unos 6.790 km'], ['Año', 'unos 687 días terrestres'], ['Día solar', 'unas 24 h 40 min'], ['Temperatura media', 'unos −65 °C'], ['Lunas', '2, Fobos y Deimos']],
    facts: [
      'Las puestas de sol en Marte son azuladas, porque el polvo fino dispersa la luz de forma distinta a nuestro aire.',
      'El helicóptero Ingenuity hizo allí, en 2021, el primer vuelo motorizado y controlado en otro planeta.',
      'Fobos se acerca poco a poco y debería romperse o caer en Marte dentro de decenas de millones de años.'
    ],
    spots: { olympus: ['Monte Olimpo', 'Volcán de unos 22 km de altura, más del doble que el Everest, y unos 600 km de ancho.'], valles: ['Valles Marineris', 'Un sistema de cañones de unos 4.000 km de largo y hasta 7 km de profundidad.'], cap: ['Casquete polar', 'Hielo de agua, cubierto en invierno por una capa de dióxido de carbono congelado, el hielo seco.'] }
  },
  'jupiter': {
    name: 'Júpiter', type: 'Gigante gaseoso',
    intro: 'El planeta más grande del Sistema Solar: una bola de hidrógeno y helio con tormentas mayores que la Tierra.',
    how: [
      'No hay suelo donde pisar. El gas se vuelve cada vez más denso con la profundidad, hasta que el hidrógeno se hace líquido y se comporta como metal.',
      'Las franjas claras y oscuras son nubes de amoníaco y otros compuestos, estiradas por vientos que soplan en sentidos opuestos.',
      'Júpiter gira en menos de 10 horas, el día más corto entre los planetas. Esa rotación lo deja visiblemente achatado en los polos.'
    ],
    numbers: [['Diámetro en el ecuador', 'unos 143.000 km (11 Tierras)'], ['Masa', 'unas 318 Tierras'], ['Año', 'unos 11,9 años terrestres'], ['Día', 'unas 9 h 56 min'], ['Lunas conocidas', 'más de 95, y el número sigue creciendo']],
    facts: [
      'En 1610, Galileo vio cuatro lunas girando alrededor de Júpiter, prueba de que no todo orbitaba la Tierra.',
      'Europa, una de esas lunas, probablemente esconde un océano salado bajo el hielo. La sonda Europa Clipper despegó en 2024 para investigarla.',
      'Júpiter también tiene anillos, tan tenues que solo se descubrieron en 1979, con la Voyager 1.',
      'Ganímedes es la luna más grande del Sistema Solar, mayor que el planeta Mercurio.'
    ],
    spots: { spot: ['Gran Mancha Roja', 'Una tormenta mayor que la Tierra, observada desde hace al menos 150 años y que se está encogiendo.'], bands: ['Franjas de nubes', 'Corrientes de viento en sentidos opuestos, a más de 400 km/h.'], io: ['Ío', 'El cuerpo con más volcanes activos del Sistema Solar, amasado por las mareas de Júpiter.'] }
  },
  'saturno': {
    name: 'Saturno', type: 'Gigante gaseoso',
    intro: 'El planeta de los anillos: billones de trozos de hielo girando en un disco inmenso e increíblemente fino.',
    how: [
      'Los anillos son casi todo <b>hielo de agua</b>, en trozos que van de granos de polvo a bloques del tamaño de casas.',
      'Se extienden unos 280 mil km de punta a punta, pero en su mayor parte tienen solo unos 10 metros de espesor.',
      'La gravedad de las lunas esculpe huecos y ondas en los anillos. El mayor, la División de Cassini, lo mantiene abierto sobre todo la luna Mimas.',
      'Saturno es, en promedio, menos denso que el agua, y gira tan rápido que es el planeta más achatado de todos.'
    ],
    numbers: [['Diámetro en el ecuador', 'unos 120.500 km'], ['Masa', 'unas 95 Tierras'], ['Año', 'unos 29,4 años terrestres'], ['Día', 'unas 10,7 horas'], ['Lunas conocidas', 'más de 270']],
    facts: [
      'En 2025, la confirmación de 128 lunas nuevas dejó a Saturno como líder indiscutible del Sistema Solar.',
      'La luna Encélado lanza chorros de agua de un océano bajo el hielo. La sonda Cassini los atravesó.',
      'Cada 15 años, más o menos, los anillos quedan de canto hacia la Tierra y casi desaparecen. Ocurrió en 2025.',
      'Los anillos podrían ser mucho más jóvenes que el planeta, pero su edad aún se debate.'
    ],
    spots: { ring: ['Anillo B', 'El más ancho, denso y brillante. Fíjate en la sombra que el planeta proyecta sobre él.'], cassini: ['División de Cassini', 'Una franja casi vacía de unos 4.800 km de ancho.'], hexagon: ['Hexágono polar', 'En el polo norte, una corriente de aire forma un hexágono más ancho que la Tierra. Se vio por primera vez en imágenes de las Voyager.'], titan: ['Titán', 'Mayor que Mercurio, tiene una atmósfera densa y lagos de metano líquido. La misión Dragonfly de la NASA planea volar allí.'] }
  },
  'urano': {
    name: 'Urano', type: 'Gigante de hielo',
    intro: 'Un mundo azul verdoso que gira acostado, como si rodara alrededor del Sol.',
    how: [
      'El eje de Urano está inclinado unos 98°. La explicación más aceptada es una colisión con un cuerpo del tamaño de la Tierra, o mayor, al inicio del Sistema Solar.',
      'Por eso, cada polo pasa unos 42 años de luz continua seguidos de 42 años de oscuridad.',
      'El <b>metano</b> de la atmósfera absorbe la luz roja y devuelve el azul verdoso. Debajo hay un manto caliente y denso de agua, amoníaco y metano.'
    ],
    numbers: [['Diámetro en el ecuador', 'unos 51.100 km (4 Tierras)'], ['Año', 'unos 84 años terrestres'], ['Día', 'unas 17 horas'], ['Temperatura', 'unos −195 °C en lo alto de las nubes'], ['Lunas conocidas', 'al menos 28']],
    facts: [
      'Fue el primer planeta descubierto con telescopio, por William Herschel, en 1781.',
      'Solo una sonda pasó por allí: la Voyager 2, en 1986.',
      'Las lunas de Urano llevan nombres de personajes de Shakespeare y de Alexander Pope, como Titania, Oberón y Ariel.',
      'En 2025, el telescopio James Webb reveló una posible luna nueva, de unos 10 km.'
    ],
    spots: { axis: ['Polo norte', 'El eje está tan tumbado que el polo apunta casi al Sol en parte de la órbita.'], rings: ['Anillos', 'Trece anillos conocidos, estrechos y oscuros, descubiertos a partir de 1977. Aquí se ven más que en la realidad.'], methane: ['Neblina de metano', 'Una capa de neblina da al planeta un aspecto liso, casi sin detalles.'] }
  },
  'netuno': {
    name: 'Neptuno', type: 'Gigante de hielo',
    intro: 'El planeta más lejano del Sol: frío, oscuro y barrido por los vientos más rápidos del Sistema Solar.',
    how: [
      'Neptuno se encontró con matemáticas. Desvíos en la órbita de Urano indicaron dónde buscar, y fue avistado en 1846, muy cerca del punto calculado.',
      'Irradia más del doble de la energía que recibe del Sol. Ese calor interno ayuda a mover la atmósfera.',
      'Las tormentas oscuras aparecen y desaparecen en pocos años. La Gran Mancha Oscura, vista por la Voyager 2 en 1989, ya no estaba en 1994.'
    ],
    numbers: [['Diámetro en el ecuador', 'unos 49.500 km'], ['Distancia al Sol', 'unos 4.500 millones de km'], ['Año', 'unos 165 años terrestres'], ['Vientos', 'hasta unos 2.000 km/h'], ['Lunas conocidas', 'al menos 16']],
    facts: [
      'Un estudio de 2024 mostró que Neptuno es mucho más pálido que en las fotos famosas, con un color parecido al de Urano. El azul intenso venía del realce de contraste. Aquí usamos un azul intermedio.',
      'Desde su descubrimiento, Neptuno ha completado una sola vuelta alrededor del Sol, en 2011.',
      'Al mediodía en Neptuno, la luz del Sol es unas 900 veces más débil que en la Tierra.'
    ],
    spots: { storm: ['Gran Mancha Oscura', 'Una tormenta del tamaño de la Tierra, registrada por la Voyager 2 en 1989. Ya desapareció, pero surgieron otras.'], wind: ['Vientos supersónicos', 'Llegan a unos 2.000 km/h, los más rápidos medidos en un planeta del Sistema Solar.'], triton: ['Tritón', 'Orbita en sentido contrario a la rotación de Neptuno, señal de que fue capturada. Tiene géiseres de nitrógeno.'] }
  }
};

export const SOLAR_TEXT = { pt, en, es };
