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

## Estado atual — versão 1.5.0
A fundação técnica está em desenvolvimento na branch `foundation/v0.2.0`. A tela Cidade mostra a cartografia real de Rio Grande, quatro setores fictícios, oito bairros, 32 terrenos demonstrativos (quatro por bairro), quatro pontos de interesse e edifícios civis persistidos na campanha. O jogador pode selecionar um terreno livre e registrar uma casa, prédio residencial ou comércio. Os edifícios são marcadores gráficos leves ancorados no mapa e permanecem salvos via Zustand e IndexedDB. A campanha existente recebe migração compatível para incluir a lista inicial de edifícios.

Setores e pontos são abstrações fictícias de gameplay: não representam estabelecimentos reais, bairros oficiais nem limites administrativos. Os terrenos são células demonstrativas geradas a partir de polígonos de planejamento fictícios, não lotes cadastrais reais. O catálogo central define custos de construção (casa R$ 500, prédio R$ 1.200, comércio R$ 800), melhorias por nível e limite de nível 3. O jogador pode selecionar um edifício, melhorar seu nível com desconto no caixa e alterar sua aparência visual, ou demolir com confirmação e receber reembolso de 35% do investimento contabilizado. A demolição libera o terreno novamente. Construções, melhorias, demolições e eventos são persistidos na campanha local. O mapa atualiza dinamicamente o estado de ocupação dos terrenos. A primeira camada de vida urbana calcula indicadores fictícios a partir dos edifícios da campanha: capacidade habitacional, população estimada (75% da capacidade), residências, comércios e índice de desenvolvimento por bairro. Casas oferecem quatro vagas habitacionais no nível 1 e prédios residenciais dezesseis; cada nível adicional acrescenta duas vagas à casa e oito ao prédio. O painel da cidade apresenta totais e indicadores dos oito bairros. Esses números são regras demonstrativas do jogo, não dados demográficos reais. Os indicadores são derivados dos edifícios persistidos, portanto não exigem armazenamento duplicado. A economia ainda é básica: não há renda recorrente, manutenção, zoneamento restritivo ou simulação urbana completa.


### População dinâmica — versão 1.2.0
A campanha agora persiste a população por bairro. Campanhas antigas recebem uma migração automática que inicializa os moradores a partir de 75% da capacidade residencial existente, preservando edifícios, caixa, organização, dia e histórico. A cada avanço diário, cada bairro recebe até dois moradores, limitado às vagas habitacionais disponíveis. O crescimento cessa automaticamente quando a capacidade é atingida. O painel mostra população atual, capacidade total, vagas livres e moradores por bairro. A população é uma métrica fictícia da simulação, não um dado demográfico real. Não há ainda migração entre bairros, mortalidade, renda ou demanda habitacional avançada.


### Atividade econômica urbana — versão 1.3.0
Os bairros agora apresentam indicadores fictícios de demanda e atividade comercial, derivados da população e da quantidade de estabelecimentos. A regra de referência considera um comércio sugerido para cada 30 moradores. O painel calcula a quantidade sugerida, a diferença entre demanda estimada e comércios existentes e um índice demonstrativo de atividade comercial por bairro. A média dos índices aparece no resumo da cidade. Esses indicadores não geram dinheiro e não alteram o caixa: servem para avaliar distribuição comercial e preparar o balanceamento de uma futura economia. A classificação é: sem comércio, baixa, moderada ou alta. Não representa dados econômicos reais.


### Serviços públicos e qualidade de vida — versão 1.4.0
O catálogo de construções inclui postos de saúde e escolas fictícias, que podem ser construídos em terrenos livres, melhorados até o nível 3 e demolidos pelas mesmas regras de gerenciamento dos demais edifícios. Um posto atende uma capacidade demonstrativa de 80 moradores no nível 1 e mais 40 por nível adicional; uma escola atende 100 moradores no nível 1 e mais 50 por nível adicional. A cobertura de cada serviço é calculada por bairro e limitada a 100%. O índice de qualidade de vida combina cobertura de saúde (40%), educação (40%) e atividade comercial (20%). Bairros sem população têm índice zero. O painel mostra cobertura agregada, equipamentos disponíveis, qualidade de vida e necessidades de serviço por bairro. São regras fictícias de gameplay, sem relação com a cobertura real de serviços públicos. Não geram receitas nem despesas.


### Eventos urbanos e qualidade de vida — versão 1.5.0
A simulação agenda eventos fictícios de bairro em um ciclo determinístico a cada três dias: feira comunitária, mutirão de serviços, interrupção temporária de atividades e programa educacional. Cada evento fica associado a um bairro e dura três dias de campanha. Eventos ativos modificam temporariamente a chegada de moradores; a qualidade de vida também influencia o crescimento: bairros com índice igual ou superior a 80 recebem um impulso, enquanto bairros com índice maior que zero e abaixo de 10 sofrem uma redução; bairros sem população ou sem pontuação calculada mantêm o crescimento-base. O crescimento continua limitado a duas pessoas por bairro por dia e à capacidade habitacional disponível. O histórico registra bairro e duração do evento. O ciclo é determinístico para facilitar balanceamento e testes; não usa aleatoriedade nem altera caixa, renda ou custos. Esses eventos e efeitos são fictícios.
