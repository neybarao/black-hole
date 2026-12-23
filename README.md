# Horizon

Site 3D e interativo sobre buracos negros, o Sistema Solar e outros corpos celestes: pulsar, Betelgeuse, anã branca, berçário estelar e galáxia espiral.

- Buraco negro renderizado em tempo real com integração de raios de luz (métrica de Schwarzschild), disco de acreção com efeito Doppler relativístico e lente gravitacional
- Sistema Solar com o Sol, os oito planetas, luas e cinturão de asteroides: mapas reais, atmosferas, sombras dos anéis e das luas, posição inicial aproximada do dia e proporção real entre os períodos orbitais
- Navegação livre ao redor de cada objeto, viagem animada entre eles e pontos de interesse clicáveis
- Textos educativos com valores aproximados (as estimativas variam entre estudos)

Feito com [three.js](https://threejs.org) r160 (incluído em `vendor/`, licença MIT). Sem etapa de build: o GitHub Actions publica a pasta no GitHub Pages a cada push na `main`.

Para rodar localmente: `python3 -m http.server` e abra `http://localhost:8000`.

## Créditos das imagens

Os arquivos em `img/planets/` e `img/sky/` foram redimensionados, recoloridos ou combinados a partir de:

- Sol, planetas, Lua, relevo e nuvens da Terra: [Solar System Scope](https://www.solarsystemscope.com/textures/), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Terra de dia, luzes noturnas e máscara de oceanos: imagens de exemplo do pacote [three-globe](https://github.com/vasturiano/three-globe) (licença MIT), derivadas de mapas da NASA
- Via Láctea e estrelas do fundo: [Deep Star Maps 2020](https://svs.gsfc.nasa.gov/4851), NASA/Goddard Space Flight Center Scientific Visualization Studio

Os arquivos `*-hd` só são baixados quando o corpo entra em foco. No celular, só os do Sol, de Júpiter e de Saturno.
As posições em `img/sky/estrelas.bin` foram extraídas do mapa da NASA. No sistema solar o céu usa a orientação real em relação ao plano das órbitas; no espaço profundo ele é girado para deixar o centro da galáxia ao fundo.

Os anéis de Saturno e de Urano, as nuvens de Vênus e as luas menores são gerados por código. As cores de Marte, Netuno e Júpiter foram ajustadas.
