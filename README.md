# STREET RACING BRASIL – OPEN WORLD

Protótipo jogável da **Fase 1**: Brasília estilizada em 3D, veículo dirigível com corpo rígido Rapier, câmeras alternáveis, controles desktop/celular, corrida por checkpoints e salvamento local.

## Requisitos
- Node.js 20+
- Navegador moderno com WebGL 2 recomendado

## Executar
```bash
npm install
npm run dev
```
Abra o endereço indicado pelo Vite. Para compilar:
```bash
npm run build
npm run preview
```

## Instalação PWA
Acesse a versão hospedada por **HTTPS** (ou localhost), use "Instalar aplicativo"/"Adicionar à tela inicial". O Service Worker armazena o shell e recursos requisitados. Abra uma vez online para cachear os arquivos da aplicação antes de jogar offline.

## Controles
- W / S ou ↑ / ↓: acelerar / frear
- A / D ou ← / →: esterçar
- Espaço: freio de mão
- C: alternar câmera
- Esc: menu
- Celular: botões táteis na parte inferior

## Escopo honesto da versão
Esta entrega é um protótipo jogável de Fase 1, não o jogo nacional completo descrito no documento. A cidade é uma área urbana estilizada, a corrida é um circuito curto de checkpoints e o veículo usa física arcade baseada em corpo rígido. Fase 2 adiciona garagem com seleção de veículos, concessionária com compra de quatro classes/modelos fictícios, pintura livre e upgrades de motor, turbo, freios e pneus que alteram parâmetros da condução. Trânsito, pedestres, mapa nacional, clima, polícia, IA de adversários, áudio completo, customização detalhada e multiplayer ainda não estão implementados.

## Arquitetura e próximas etapas
O projeto está organizado como base modular para separar `World`, `Vehicle`, `Race`, `SaveSystem`, `UI` e `PWA`. Próxima evolução recomendada: extrair esses módulos, implementar veículos com parâmetros próprios, tráfego e IA, e dividir o mapa em regiões com carregamento por proximidade.

## Salvamento
O progresso (saldo, carros adquiridos, carro selecionado, pintura, upgrades e melhor tempo) usa `localStorage` nesta primeira fatia para manter a instalação simples. Migrar para IndexedDB e adicionar exportação/importação de backup antes de ampliar os dados da carreira.

## Offline
O Service Worker aplica cache-first para arquivos já visitados e guarda recursos da aplicação. A primeira abertura precisa baixar as dependências. Em produção, hospede o build inteiro em HTTPS e teste a instalação e o modo avião em cada navegador-alvo.

## Fase 2 — Garagem e economia
- **Meus carros:** seleção dos veículos já adquiridos.
- **Concessionária:** quatro veículos fictícios com preços, potência, velocidade final e peso.
- **Preparação:** pintura por seletor de cor e upgrades em motor, turbo, freios e pneus.
- Os upgrades afetam as forças de aceleração/frenagem/aderência e o limite de velocidade do veículo.
- Dados novos são migrados com valores padrão quando um save da Fase 1 é encontrado.
