# GANGS WORLD

Jogo web de gerenciamento e estratégia ambientado no Brasil.

## Visão do projeto
- Mapa jogável restrito ao território brasileiro.
- Primeira cidade: Rio Grande, Rio Grande do Sul.
- Mapa urbano estilizado baseado em geografia real, com representação lúdica.
- Organizações, personagens, relações, eventos e disputas do gameplay são fictícios e simulados.
- Referências históricas reais ficam em uma área enciclopédica separada, com fontes e contexto.

## Princípios de conteúdo
O jogo não fornece instruções operacionais sobre atividades criminosas, rotas, pontos de atuação, métodos de recrutamento ou evasão. Informações reais são apresentadas em nível histórico e separadas claramente dos sistemas fictícios.

## Stack
- React 18 + TypeScript + Vite
- PixiJS 8 para renderização 2D/2.5D
- Zustand para estado da campanha
- IndexedDB (idb) para persistência local
- Interface responsiva para desktop e iPhone

## Arquitetura inicial
- `src/engine`: tipos de domínio e processamento de turnos
- `src/graphics`: renderização PixiJS
- `src/stores`: estado da campanha
- `src/persistence`: armazenamento local

## Estado
Fundação técnica em desenvolvimento na branch `foundation/v0.2.0`. O mapa PixiJS atual é apenas um cenário demonstrativo, não uma representação geográfica real de Rio Grande.