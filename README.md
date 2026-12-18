# GANGS WORLD

Jogo web de gerenciamento e estratégia ambientado no Brasil.

## Visão do projeto
- Mapa jogável restrito ao território brasileiro.
- Primeira cidade: Rio Grande, Rio Grande do Sul.
- Base cartográfica geográfica real com OpenStreetMap e MapLibre GL JS.
- Camadas de gameplay (setores, bairros, edifícios, marcadores e elementos 2.5D) são fictícias e separadas da cartografia de referência.
- Organizações, personagens, relações, eventos e disputas do gameplay são fictícios e simulados.
- Referências históricas reais ficam em uma área enciclopédica separada, com fontes e contexto.

## Princípios de conteúdo
O jogo não fornece instruções operacionais sobre atividades criminosas, rotas, pontos de atuação, métodos de recrutamento ou evasão. Informações reais são apresentadas em nível histórico e separadas claramente dos sistemas fictícios.

## Stack
- React 18 + TypeScript + Vite
- MapLibre GL JS para navegação geográfica, zoom e mapa base
- OpenStreetMap como fonte cartográfica inicial
- PixiJS 8 reservado para camadas visuais 2D/2.5D do jogo
- Zustand para estado da campanha
- IndexedDB (idb) para persistência local
- Interface responsiva e controles por toque para iPhone

## Mapa e atribuição
A tela Cidade abre Rio Grande, RS, usando como centro inicial as coordenadas aproximadas da sede municipal (-32.035, -52.09861), conforme referência cartográfica do IBGE. O mapa usa os tiles padrão do OpenStreetMap e exibe a atribuição exigida: © OpenStreetMap contributors.

O servidor público de tiles do OpenStreetMap tem capacidade limitada e política própria de uso. A integração atual serve como protótipo de navegação interativa, solicitando apenas os tiles visíveis. Antes de uma publicação com tráfego maior, será necessário escolher um provedor de tiles adequado ou hospedar a própria infraestrutura. Não há download offline nem pré-carregamento de áreas.

## Arquitetura
- `src/engine`: tipos de domínio e processamento de turnos
- `src/graphics`: renderização do mapa e futuras camadas visuais
- `src/stores`: estado da campanha
- `src/persistence`: armazenamento local

## Estado
Fundação técnica em desenvolvimento na branch `foundation/v0.2.0`. A tela Cidade mostra a cartografia real de Rio Grande, quatro setores fictícios e quatro pontos de interesse civis demonstrativos (praça, clínica, escola e parque). Toque em um setor ou ponto para consultar sua descrição. Esses elementos são abstrações de gameplay, não estabelecimentos reais nem limites oficiais de bairros. O mapa usa importações nomeadas do MapLibre GL JS. Ainda não existem edifícios interativos, economia simulada ou sistemas completos de gestão urbana.\n\nA versão 0.4.0 inaugura a primeira camada de gameplay geográfica. Os pontos de interesse usam camadas GeoJSON do MapLibre e possuem descrições interativas. Os próximos passos são converter setores em bairros configuráveis, adicionar edifícios civis fictícios e implementar seleção e construção com controles adequados para toque.
