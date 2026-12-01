# Rota Global — checklist de entrega

**Atualizado em:** 01/12/2026  
**Branch de trabalho:** `audit/rota-global-product-review`  
**Produção:** `main` preservada; alterações ainda não mescladas.

## Entregue nesta etapa

- [x] Aplicar a paleta de referência verde profundo, oliva, off-white e branco em `index.html` e `familias.html`.
- [x] Reestruturar o cabeçalho desktop com busca global funcional e acesso às atualizações.
- [x] Reestruturar a sidebar desktop com marca, grupos, ícones, estado ativo e CTA de rota.
- [x] Criar navegação mobile compacta (Início, Rota, Países, Mais) com expansão funcional do menu.
- [x] Tornar a busca global funcional, localizando módulos e conteúdo existente.
- [x] Tornar o diretório de países pesquisável sem inventar filtros ou pontuações.
- [x] Criar comparador de países que reutiliza os dossiês cadastrados e seus links originais.
- [x] Reorganizar o dashboard para apresentar o cartão de plano como hero e os indicadores em grade responsiva.
- [x] Mover os controles de perfil para Meu plano e o painel de espaço familiar para Família e dependentes.
- [~] Shell visual e navegação contextual: camada de layout responsiva por módulo, cartões e controles padronizados, subnavegação entre áreas principais. Ainda falta validação visual pixel a pixel em cada tela.
- [~] Dashboard principal: saudação, família, destino, objetivo, profissão, data-alvo e próximas três etapas derivados do perfil e checklist ativos.
- [~] Projeção financeira da meta: poupança mensal necessária calculada a partir da meta e data-alvo, comparada com saldo e poupança adicional informados.
- [~] Tela 1 — Login: estrutura de duas colunas, formulário e ações existentes preservados, layout responsivo. A paisagem atual é vetorial e ainda não reproduz a fotografia de referência.
- [~] Onboarding de 12 etapas: etapas navegáveis, campos adicionais persistidos no perfil, sincronização com nome, nacionalidade, família, formação, profissão, idioma, finanças, destino e prazo já usados pelo sistema. A revisão final não estima elegibilidade migratória.
- [~] Tela de diagnóstico: painel de completude do cadastro, documentos e etapas, com critérios transparentes e sem score migratório inventado.
- [~] Simulador de custos: formulário editável, detalhamento e reserva, sem valores pré-carregados ou câmbio inventado.
- [~] Documentos e prazos: indicadores derivados do checklist e das validades cadastradas.
- [~] Jornada e cronograma: datas por etapa salvas no perfil, prazos atrasados e próximos derivados dos valores inseridos.
- [~] Finanças, comparador de cidades, família, idiomas, trabalho e alertas: indicadores calculados com dados do perfil e estados reais.
- [~] Trabalho e oportunidades: funil de vagas salvas no perfil, status editável, evidências, links e retornos atrasados/próximos. Busca externa é apenas descoberta; nenhuma vaga é marcada como confirmada sem registro do usuário.
- [~] Família e dependentes: cadastro de integrantes por perfil (nome, vínculo e idade), persistido localmente/remotamente no plano existente, sem declarar elegibilidade automática.
- [~] Preferências de alertas: temas de documentos, rota, trabalho, benefícios e publicações oficiais salvos por perfil. São preferências locais do painel; push/SMS/e-mail não estão conectados.
- [~] Apoio, bolsas e benefícios: catálogo filtrável com fontes primárias do Canadá, estados de chamadas e elegibilidade condicional. Outras jurisdições aparecem como pesquisa pendente.
- [~] Tela de detalhes de país: ficha por destino alimentada pelos 7 dossiês existentes, seletor com o índice de 249 jurisdições e abas por tema. Seções sem dado estruturado aparecem como pendentes; país ativo acompanha o destino do perfil.
- [ ] Todas as 18 telas: concluir a reprodução de cada composição e componentes exclusivos e executar comparação visual pixel a pixel em desktop e mobile; não declarar a aplicação idêntica.
- [x] Adicionar ícone vetorial, manifesto PWA e registro do service worker.
- [x] Implementar cache offline do shell e estratégia network-first para o feed migratório.
- [x] Criar a seção **Atualizações oficiais** com filtros por país e pesquisa.
- [x] Criar coletor automatizado de fontes governamentais com links primários, datas de publicação quando fornecidas e data da coleta.
- [x] Agendar coleta a cada 6 horas e permitir execução manual pelo GitHub Actions.
- [x] Preservar registros anteriores quando uma fonte falha e sinalizar dados antigos como preservados.
- [x] Validar páginas, assets, JavaScript inline, service worker, sintaxe Python e esquema JSON.
- [x] Executar coleta real: 50 registros recebidos de fontes oficiais operacionais.
- [x] Publicar Preview no Vercel após as alterações.

## Fontes monitoradas

| País / órgão | Estado atual | Observação |
|---|---|---|
| Canadá — IRCC | Operacional | 30 publicações coletadas |
| Reino Unido — UKVI | Operacional | 20 publicações coletadas |
| Portugal — AIMA | Bloqueada | Falha de cadeia TLS no endpoint oficial; nenhum dado foi inventado |
| Estados Unidos — Department of State | Bloqueada | O endpoint oficial retorna HTTP 403 ao coletor |

**Importante:** 50 é a quantidade de publicações obtidas nesta coleta, não a quantidade de mudanças legislativas. Notícias e comunicados não são automaticamente regras vigentes.

## Fidelidade visual — estado real

O shell principal, login estrutural, onboarding funcional, ficha de país, dashboards de dados, simulador, catálogo de benefícios e controles de perfil estão implementados em camadas incrementais. A reprodução de cada composição visual ainda não foi verificada pixel a pixel. Cada tela exige validação visual em desktop e mobile antes de declarar fidelidade integral. A aplicação original continua sendo um HTML/JavaScript grande e suas seções internas ainda não reproduzem integralmente a composição dos 18 mockups. A implementação de cada tela (hero, KPIs, comparadores, cronograma, gráficos, estados e conteúdo dinâmico) deve ser feita por módulo, preservando os dados e as funções existentes. Não declarar identidade visual 100% concluída até validar visualmente cada tela em desktop e mobile.

## Pendências prioritárias

- [ ] Resolver acesso TLS ao portal AIMA sem desativar a verificação de certificados.
- [ ] Resolver acesso ao Visa Bulletin oficial dos EUA sem contornar bloqueios ou substituir a fonte primária.
- [ ] Adicionar fontes oficiais verificadas para Austrália, Irlanda, Nova Zelândia, Espanha, França, Alemanha e demais países do escopo.
- [ ] Implementar classificação de publicação: proposta, anunciada, aprovada, em vigor, suspensa ou encerrada — sempre com evidência oficial e sem inferência automática não validada.
- [ ] Implementar IA para síntese com referências obrigatórias, distinguindo resumo da fonte, interpretação e nível de confiança. Requer configuração segura de credencial de IA; não há resumo de IA nesta entrega.
- [ ] Expandir fichas estruturadas por país/rota além dos 7 dossiês iniciais, com requisitos, documentos, elegibilidade, custos, prazos e data da última validação oficial.
- [ ] Ampliar o catálogo de bolsas/benefícios por país; as fichas ainda não pesquisadas permanecem marcadas como pendentes.
- [ ] Executar testes E2E em navegador e dispositivos.
- [ ] Validar autenticação, RLS, Storage e sincronização familiar no Supabase remoto.
- [ ] Validar instalação PWA real em dispositivos.

## Regras de qualidade

1. Nenhuma regra migratória é criada a partir de notícia sem confirmação na legislação, regulamento ou orientação oficial aplicável.
2. Toda afirmação variável precisa de fonte primária, URL e data de verificação.
3. Falha de fonte deve aparecer como falha; não pode ser substituída por dado inventado.
4. Dados antigos precisam ser identificados como antigos/preservados.
5. Nenhuma migração destrutiva ou publicação em produção sem validação.
