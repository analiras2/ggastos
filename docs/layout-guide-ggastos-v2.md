# Layout Guide - GGastos v2

## Metadados
- Projeto: GGastos v2
- Data: 2026-07-11 (atualizado em 2026-12-15 com o redesenho da tela do mês)
- Status: direção visual vigente; a tela do mês, o seletor de mês e a barra inferior seguem o Figma
- Uso principal: base para Claude Design / exploração visual / implementação mobile
- Idioma: PT-BR

## Fontes de verdade
- Figma `GGastos` (`tqFkh6SE5Rt5bjRkWcTP4p`): tela do mês (`42:1947`), aba Transações (`42:2282`),
  avisos de fatura (`52:9120`, `53:9227`), calendário (`3:1763`) e barra inferior (`38:1409`)
- `src/shared/theme/ggastos-theme.ts`: tokens implementados (cor, tipo, espaço, raio)
- `docs/prd-ggastos-v2.md`
- `.specs/features/foundation-supabase-mobile/spec.md`
- `.specs/features/monthly-core/spec.md`
- `.specs/features/monthly-core/design.md`

## Quando este layout precisa estar definido
- Milestone 1: basta um `app shell` com auth, navegação base e placeholders.
- Milestone 2: o layout funcional precisa estar definido antes da implementação das telas reais.
- Em termos práticos, o design precisa estar fechado antes de construir:
  - dashboard mensal;
  - criação de planejamento;
  - detalhe por categoria;
  - estados vazios e feedbacks de sync/manual.

## Objetivo do layout
Traduzir a proposta central do GGastos para uma interface mobile clara:
- mostrar `planejado vs. realizado` sem ambiguidade;
- destacar o quanto do mês já está comprometido;
- permitir leitura rápida do mês atual;
- manter explicabilidade sobre a origem dos números;
- evitar a aparência genérica de app bancário ou dashboard corporativo.

## Norte de produto
O GGastos não é um banco e não é um app de gastos focado apenas em histórico.
O produto é um planejador financeiro mensal com importação bancária como apoio.

Isso precisa aparecer no layout:
- o mês é a unidade principal da experiência;
- planejamento tem peso visual igual ou maior que transações já ocorridas;
- categorias precisam explicar o orçamento, não apenas listar lançamentos;
- a interface deve comunicar previsão, progresso e compromisso futuro.

## Direção visual proposta

### Mood
- Calmo
- Editorial
- Prático
- Confiável
- Humano

### Personalidade da interface
- Mais "planner financeiro" do que "internet banking".
- Mais "clareza de orçamento" do que "gráficos chamativos".
- Mais "papel, organização e ritmo mensal" do que "fintech neon".

### Referências de linguagem visual
Use apenas como direção de linguagem, não para copiar layout:
- clareza e foco de leitura de apps de notas/calendário;
- organização em blocos de dashboards pessoais;
- cards com respiro e hierarquia editorial;
- visual leve, sem dark mode agressivo e sem excesso de brilho.

## Design Direction Summary

### Paleta
Base branca e preta, com cor só onde ela explica algo (tipo de lançamento, categoria, status).
Os nomes abaixo são os de `GgastosColors`.
- `bgBase` / `bgSurfaceRaised`: `#FFFFFF` - fundo das telas, cards, sheets e barra inferior
- `bgSurface`: `#F2F2F7` - cards de resumo, trilho do controle segmentado, botões redondos
- `inkStrong`: `#000000` - texto principal e ícone ativo
- `inkSoft`: `#707070` - texto secundário
- `inkFaint`: `#8E8E93` - legendas, ícones inativos, títulos de dia
- `inkFainter`: `#AEAEB2` - dias da semana do calendário
- `lineSoft` / `lineSofter`: `#E5E5EA` / `#E9E9E9` - divisores, círculo de "hoje", linha da barra
- `brandPrimary`: `#000000` - botões principais (pílula preta), avisos pretos, botão "+"
- `income`: `#34C759` - entradas e valores recebidos
- `expense`: `#E25C5C` - saídas e valores pagos
- `investment`: `#5856D6` - investimentos
- `transfer`: `#8E8E93` - transferências neutras
- `warning`: `#C28A2C` - pendências e revisão manual (ex.: selo na aba Plano)

### Tipografia
- Títulos e métricas: `Space Grotesk`
- Corpo, labels e navegação: `Manrope`
- O Figma usa SF Pro/Inter; no app mantemos as duas fontes acima, com os tamanhos do Figma.

### Uso tipográfico
- métricas principais: grandes, densas, com forte contraste;
- labels explicativos: menores e suaves;
- mês atual: título com presença visual, quase como capa editorial;
- números devem ser extremamente legíveis.

### Layout approach
- app mobile-first;
- grid de 8pt;
- superfícies empilhadas com bastante hierarquia vertical;
- cards com cantos arredondados médios, não exagerados;
- header do mês com forte identidade;
- CTA principal sempre claro e visível;
- uso de `bottom sheet` para ações rápidas e formulários leves;
- lista de categorias com densidade média, não compacta demais.

## Princípios de interface
1. Nunca misturar `planejado` e `realizado` sem rotular claramente (cada transação diz
   `Valor pago`/`Valor recebido` ou `Valor pendente`).
2. O resumo do mês mostra `Entrada`, `Saída` e `Saldo mensal` lado a lado.
3. Um aviso por vez: o mais importante aparece como card preto no topo.
4. Transferências internas devem parecer neutras, não custo.
5. A explicabilidade deve estar próxima do número, sem exigir navegação complexa.
6. O mês atual deve ser entendível em menos de 5 segundos.

## Arquitetura de navegação

### Barra inferior (implementada)
Barra branca presa à borda de baixo, cantos superiores arredondados (20) e linha fina no topo.
Ordem: `Mês`, `Plano`, botão `+`, `Estatísticas`, `Perfil`.
- Aba ativa: ícone preto com o nome embaixo; a aba `Mês` mostra a abreviação do mês aberto
  no painel (`Dez`, `Jan`).
- Abas inativas: só o ícone, em cinza.
- `+`: círculo preto um pouco acima da barra; abre o menu `Novo lançamento` / `Importar fatura`
  e vira `x` enquanto o menu está aberto.
- `Plano` mostra um selo com o número de pendências de revisão.
- O mês escolhido no painel é guardado ao trocar de aba.
- O Figma desenha 4 abas sem o `+`; mantivemos as abas atuais e o `+` por decisão de produto.

### Prioridade visual
- `Mês` é a tela principal e default do app.
- `Plano` concentra planejamento, recorrentes e a revisão de pendências.
- `Estatísticas` traz os relatórios do mês.
- `Perfil` contém conta, avatar, carteira, categorias, preferências e a exclusão de dados.

## Inventário de telas

### 1. Auth / entrada
Objetivo:
- login e cadastro simples, sem excesso de marketing.

Estrutura:
- topo com marca/nome;
- mensagem curta de proposta de valor;
- formulário principal;
- CTA primário;
- CTA secundário para alternar entre entrar e criar conta.

Estilo:
- minimalista;
- foco em confiança e clareza;
- sem ilustração genérica de fintech.

### 2. Dashboard mensal
Objetivo:
- ser a tela central do produto.

Estrutura de cima para baixo (detalhes em "Anatomia detalhada do dashboard mensal"):
1. saudação com avatar e busca;
2. aviso preto (no máximo um);
3. título do mês com setas e seletor em calendário;
4. resumo `Entrada` / `Saída` / `Saldo mensal`;
5. abas `Transações` | `Categorias`;
6. lista de transações por dia, ou cards de categoria;
7. estado vazio com ilustração quando o mês não tem lançamentos.

### 3. Planejamento do mês
Objetivo:
- listar e criar compromissos futuros.

Estrutura:
- header com mês;
- resumo curto do que já está planejado;
- filtro por tipo: despesa, receita, investimento, transferência;
- lista de lançamentos planejados;
- CTA flutuante ou fixo para `Adicionar planejamento`.

### 4. Criar/editar planejamento
Objetivo:
- permitir cadastro rápido, claro e sem jargão técnico.

Campos:
- título;
- valor;
- categoria;
- impacto;
- competência;
- conta/cartão esperado opcional;
- observações;
- tipo: avulso, recorrente mensal, recorrente anual, parcelado;
- flags: opcional, fixo, obrigatório.

Padrão visual:
- preferir `bottom sheet` alta ou tela dedicada;
- mostrar preview do impacto no mês;
- esconder complexidade até ser necessária.

### 5. Detalhe de categoria
Objetivo:
- explicar por que a categoria está acima ou abaixo do esperado.

Estrutura:
- cabeçalho na cor da categoria: tipo (Despesa, Receita, Investimento), ícone, nome e fechar; o texto fica preto
  ou branco, o que for legível sobre a cor;
- menu ⋮ abre "Editar categoria" (nome, ícone, cor); só aparece nas categorias pessoais;
- seletor de mês, que troca também o mês da tela inicial;
- `Pendente` com o total: vencimento, "faltam N dias" ou "N dias de atraso" em vermelho, valor a pagar/receber;
- `Já pago` / `Já recebido` / `Já investido` com o total, do mais recente ao mais antigo, valor em cinza;
- estorno aparece negativo e desconta do total; lançamento conciliado com a fatura aparece uma vez só, pelo item da fatura;
- estado vazio claro.

Tocar em um lançamento abre o detalhe dele: data do cadastro (ou da importação), situação com `Já paguei` /
`Desfazer`, os dados que existirem e, no fim, `Excluir` e `Editar`. Campo sem valor não aparece.

O ícone de gráfico abre a análise da categoria (não aparece em "Sem categoria"), com três abas:
- `Total`: tudo até o mês selecionado; `Mês`: só ele; `Ano`: o ano inteiro dele;
- total pago e saldo devedor (em `Mês` o saldo não aparece, a lista já o mostra);
- linha dos últimos 6 meses, ou de até 4 anos, com o valor do ponto mais recente e o do pico;
- comparação: o mês com a média dos anteriores; em `Total`, a média dos últimos 6 meses com a dos 6 antes deles;
  o ano em curso com o mesmo período do ano anterior. Só contam meses a partir do primeiro com histórico;
- anéis: na despesa, % das despesas e % das receitas; na receita, % das receitas e das despesas; no investimento,
  % dos investimentos e das receitas. Sem base para comparar, aparece "—";
- os 5 lançamentos que mais pesam; em `Mês`, os que mais se repetem, quando algum se repete. Parcelas contam juntas.

Os números vêm da RPC `get_category_analysis`, com as mesmas regras do mês: conciliado conta uma vez, estorno desconta.

### 6. Revisão / conciliação
Objetivo:
- tratar o que veio do banco mas ainda não bate com o planejamento.

Estrutura:
- resumo de itens pendentes;
- cards de revisão com score/nível de confiança;
- ações rápidas: confirmar, rejeitar, ignorar;
- badges para `AUTO`, `MANUAL`, `PENDENTE`.

### 7. Conexões e sync
Objetivo:
- mostrar status da origem financeira sem parecer tela técnica demais.

Estrutura:
- lista de instituições conectadas;
- status do consentimento;
- último sync;
- CTA `Sincronizar agora`;
- mensagens acionáveis para erro/autorização expirada.

### 8. Ajustes
Objetivo:
- concentrar conta, preferências, ajuda e configuração futura.

Estrutura:
- perfil;
- conexões;
- preferências de visão do mês;
- sair da conta.

## Anatomia detalhada do dashboard mensal

### Header
- avatar redondo escolhido no perfil, ou as iniciais enquanto não há um (`UserAvatar`), saudação (`Bom dia`,
  `Boa tarde`, `Boa noite`) e o primeiro nome;
- ícone de busca no canto direito, que abre a busca de lançamentos.

### Aviso preto
- card preto com texto branco e um botão pílula branco (`NoticeCard`);
- só um aviso por vez, escolhido por prioridade: andamento do fechamento, informar o saldo da
  carteira, mês fechado, fechar o mês e importar a fatura.

### Título do mês
- ano pequeno com seta para baixo, acima do nome do mês em `displayLg`;
- setas redondas à esquerda e à direita passam para o mês anterior/seguinte;
- tocar no nome do mês volta para o mês atual.

### Seletor de mês e ano (calendário)
- abre ao tocar no ano; card branco centralizado sobre fundo escurecido;
- cabeçalho `Dezembro 2026 ›` e setas `‹ ›` que passam de mês em mês;
- dias da semana (`DOM` a `SAB`) em cinza claro e a grade de dias; hoje fica num círculo cinza;
- tocar em qualquer dia escolhe aquele mês (o app é organizado por mês, o dia não é usado);
- tocar no título troca para a grade de 12 meses, onde as setas mudam o ano e tocar num mês
  já o seleciona;
- o mesmo seletor é usado nas outras telas que escolhem mês (ex.: relatórios).

### Resumo do mês
Um card cinza (`MonthSummaryCard`) com três colunas:
- `Entrada` (seta verde), `Saída` (seta vermelha) e `Saldo mensal`;
- os valores contam só o que já foi realizado no mês; investimentos entram em `Saída`.

### Abas Transações | Categorias
Controle segmentado logo abaixo de um divisor; a aba ativa é branca sobre o trilho cinza.

`Transações`:
- agrupadas por dia, do mais recente para o mais antigo (`Hoje`, `Ontem`, `Amanhã`,
  `20 de dezembro`); lançamentos sem data ficam no fim, em `Sem data`;
- cada linha (`TransactionListRow`): ícone da categoria num círculo colorido, título,
  categoria embaixo; à direita o status (`Valor pago`, `Valor recebido`, `Valor investido`,
  `Valor transferido` ou `Valor pendente`) sobre o valor, verde para entradas e vermelho
  para saídas;
- tocar numa linha abre o detalhe da categoria (ou `Sem categoria`).

`Categorias`:
- cards (`CategoryCard`) com ícone, nome, número de lançamentos, valor realizado sobre o
  planejado e barra de progresso;
- tocar abre o detalhe da categoria.

### Avisos de fatura
Sheet que sobe de baixo (`PromptSheet`) com ilustração, título, texto, destaque e o botão
pílula preto `+ Importar fatura`:
- `Sua fatura tem novidades?`: mês atual, quando a última importação tem mais de 7 dias
  ou nunca houve importação;
- `Feche o mês organizado!`: mês passado ainda não fechado;
- aparece no máximo uma vez por dia para cada tipo; fechar no `x` ou importar conta como visto.

### Estado vazio
Ilustração, `Mês sem lançamentos`, texto curto e duas ações: `Importar fatura` e o botão
preto `+ Novo lançamento`.

## Anatomia detalhada do perfil

- título `Perfil` à esquerda e avatar de 80 px à direita, com um lápis que abre a escolha de avatar;
- cada seção tem um título e um card branco com borda fina; linhas com título, descrição e seta,
  sem ícones, separadas por uma linha fina;
- `Seus dados`: Nome (editável) e Email (só leitura, sem seta);
- `Preferências`: Notificações e Lembretes (`Em breve`, desativados), Carteira e Gráfico padrão;
- `Configurações avançadas`: Excluir dados e Categorias;
- `Sair` no fim da tela.

### Escolha de avatar
- grade de 4 colunas com 28 ilustrações (`avatar-catalog.ts`), anel rosa no selecionado;
- só salva ao tocar em `Salvar`; o id fica nos metadados da conta (`avatar_id`).

### Excluir dados
- explica o que é apagado e só libera o botão depois de digitar `EXCLUIR`;
- apaga os dados financeiros e as categorias pessoais; conta, nome e avatar continuam.

## Anatomia do fluxo de importação

Figma: seção `53:11522`. Tudo acontece em uma folha só, `Importar fatura`
(`src/features/statements/statement-import-sheet.tsx`).

- **Arquivos:** um card por arquivo com nome, tamanho, `x` e barra de progresso; o erro do arquivo ocupa o
  lugar da barra. Abaixo, `Selecionar arquivo` e o botão `Continuar`. Limite de 5.
- **Sincronizando:** esqueleto da lista e a barra inferior `Sincronizando...`.
- **Categorizar:** itens por data, com o banco na cor dele (`bankNubank`, `bankBradesco`, `bankMercadoPago`),
  título, valor e a pílula `Categorizar`.
- **Seleção:** `Selecionar` mostra as caixas e o rodapé com quantidade, total, `Cancelar` e `Categorizar`.
- **Categorizar lançamento:** título, categoria, frequência, tags e autorização são editáveis; tipo, data, valor e
  situação só são exibidos.
- **Sair com pendências:** `Quer realmente sair?`, com `Continuar categorizando` e `Sair e terminar depois`.
- **Fim:** `Tudo categorizado`, com o resumo da importação e `Concluir`.

## Sistema de componentes

### Componentes da tela do mês
Em `src/shared/ui/`:
- `UserAvatar` (com `InitialsAvatar`), `NoticeCard`, `MonthTitleHeader`, `MonthYearPicker`
  (com `CalendarDaysGrid` e `CalendarMonthsGrid`)
- `MonthSummaryCard`, `FlowArrow`, `SegmentedControl`
- `TransactionListRow`, `CategoryCard`
- `PromptSheet`
- `BottomTabBar` e `AddMenu`

Outros componentes compartilhados:
- `PlannedEntryRow`, `TransactionRow`, `EmptyStateCard`

### Status chips
- `PLANEJADO`: fundo suave neutro
- `REALIZADO`: fundo suave verde
- `PENDENTE`: fundo suave amarelo
- `CONCILIADO AUTO`: fundo suave azul-esverdeado
- `CONCILIADO MANUAL`: fundo suave azul
- `CANCELADO`: fundo suave cinza quente

### Ícones
- estilo linear, limpo, sem 3D;
- traço consistente;
- preferência por formas simples e levemente arredondadas.

## Estados importantes

### Estado vazio do mês
Deve comunicar:
- o mês ainda não tem lançamentos;
- o usuário pode começar manualmente ou importando a fatura.

CTAs:
- `+ Novo lançamento`
- `Importar fatura`

### Estado com pouco dado
- mostrar estrutura completa, mesmo com poucos itens;
- evitar sensação de app quebrado.

### Estado de erro de sync
- mensagem humana;
- explicar ação seguinte;
- nunca despejar erro técnico cru.

### Estado de categoria sem itens
- mostrar categoria, números zerados e orientação curta.

### Estado de revisão pendente
- destacar quantidade;
- permitir ação rápida sem navegar demais.

## Microcopy e tom de voz
- direto;
- claro;
- sem linguagem bancária excessiva;
- sem humor desnecessário;
- sempre orientado à próxima ação.

Exemplos de labels boas:
- `Entrada`, `Saída`, `Saldo mensal`
- `Valor pago`, `Valor recebido`, `Valor pendente`
- `Mês sem lançamentos`
- `Revisar pendências`
- `Importar fatura`

Evitar:
- `Budget health score`
- `Cashflow intelligence`
- `Optimization hub`

## Acessibilidade e legibilidade
- contraste forte entre texto e fundo;
- não depender só de cor para explicar variação;
- áreas de toque confortáveis;
- números grandes e estáveis;
- listas com boa separação vertical;
- labels sempre explícitas em métricas financeiras.

## O que evitar
- visual genérico de fintech escura com gradientes neon;
- excesso de gráficos antes de explicar o mês;
- cards demais competindo entre si;
- ícones decorativos sem função;
- excesso de roxo;
- linguagem de banco ou ERP;
- misturar transferência com despesa no mesmo tratamento visual;
- esconder ações principais atrás de menus.

## Entregáveis desejados do Claude Design
Pedir um conjunto coeso de telas mobile:
1. login/cadastro;
2. dashboard mensal;
3. criar planejamento;
4. detalhe de categoria;
5. opcional: revisão/conciliação.

Cada tela deve:
- compartilhar o mesmo design system;
- parecer parte do mesmo app;
- priorizar clareza financeira;
- respeitar a hierarquia `planejado -> realizado -> explicação`.

## Critério de sucesso visual
O layout está correto quando:
- o usuário entende em poucos segundos quanto planejou, quanto já aconteceu e quanto ainda está comprometido;
- a tela principal parece um planejador mensal, não um extrato bancário;
- categorias explicam o orçamento;
- o app parece confiável, calmo e intencional.

## Resumo operacional para IA de design
- Plataforma: app mobile
- Prioridade: dashboard mensal e planejamento
- Navegação: barra inferior branca com `+` central
- Estilo: claro, direto, base branca e preta
- Cor dominante: branco e preto; verde e vermelho só para entradas e saídas
- Tipografia: `Space Grotesk` + `Manrope`
- Evitar: fintech neon, visual corporativo frio, purple-first UI
