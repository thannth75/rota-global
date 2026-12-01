# Rota Global — Auditoria técnica inicial

**Data:** 01/12/2026  
**Branch auditada:** `main`  
**Commit auditado:** `d88fef72152ba082a5f42983d2f445fc11a9ad19`

## Resumo executivo

O Rota Global já possui uma base funcional relevante e não deve ser descartado. A branch `main` contém uma aplicação HTML/CSS/JavaScript de arquivo único (`index.html`, aproximadamente 349 KB), uma página HTML separada para famílias (`familias.html`) e uma migração Supabase. O código inclui autenticação Supabase, recuperação e confirmação de e-mail, persistência do plano principal em `migration_plans`, RPCs para espaços familiares, conteúdo informativo de destinos, links governamentais, calculadoras e acompanhamento local.

A implementação, entretanto, ainda não corresponde à experiência visual das 18 referências anexadas. O tema publicado é predominantemente azul, os estilos foram acumulados em várias versões CSS e grande parte da lógica está em um documento grande com manipuladores inline. O repositório não contém `package.json`, `README.md`, `vercel.json`, workflows GitHub Actions, `supabase/config.toml` ou Edge Functions. Não foi localizado pipeline de coleta migratória automática, central de notícias automatizada ou agendamento versionado.

**Recomendação:** preservar a base e os dados existentes, evoluir em branch separada, modularizar gradualmente e alinhar o visual às referências. Não executar substituição destrutiva nem migrar framework antes de inventariar o banco Supabase real.

## 1. Inventário

| Caminho | Evidência | Classificação preliminar |
|---|---|---|
| `index.html` | Aplicação principal; cerca de 349 KB; HTML, CSS e JavaScript inline | Parcialmente implementado; requer modularização e testes |
| `familias.html` | Aplicação familiar independente; usa `localStorage`; informa que login, sincronização e permissões precisam de integração | Parcial / protótipo separado |
| `supabase/migrations/20261112151000_create_separate_family_workspaces.sql` | RPC `create_family_workspace`, política de inserção de owner e revogação de bootstrap antigo | Migração versionada; aplicação remota não verificada |
| `supabase/` | Apenas `migrations/` aparece na árvore versionada | Incompleto para reproduzir/configurar backend |

A árvore recursiva da branch contém somente os dois HTML e uma migração SQL.

## 2. Funcionalidades encontradas

| Área | Evidência no código | Classificação |
|---|---|---|
| Login/cadastro | Supabase JS v2, `signUp`, `signInWithPassword`, `getSession`, `onAuthStateChange` | Implementado no cliente; não testado remotamente |
| Confirmação de e-mail | `resend`, tratamento de e-mail não confirmado e cooldown | Implementado no cliente; depende da configuração Supabase |
| Recuperação de senha | `resetPasswordForEmail` e `updateUser` | Implementado no cliente; callback não testado |
| Workspace individual | Lê e grava `migration_plans` filtrando `owner_user_id`; serializa estado em `plan_data` | Parcial; depende do schema/RLS e sincronização |
| Perfis | Estado local em chave separada por usuário autenticado | Implementado localmente; sincronização parcial |
| Espaços familiares | RPCs `my_rota_groups`, `create_family_workspace`, `create_group_invitation`, `accept_group_invitation_for_app` | Código cliente presente; RPCs remotas precisam ser verificadas |
| Finanças/dívidas | Função `calculate()` para renda, despesas, saldo, metas e progresso; dívidas no estado do perfil | Parcial; faltam testes de borda e persistência |
| Documentos/validade | Checklists e registros no estado do perfil | Parcial; não há evidência versionada de upload privado |
| Países/rotas | Diretório ISO, dossiês textuais, atlas e links governamentais | Parcial; cobertura e atualização editorial precisam ser verificadas |
| Cidades | Conteúdo de comparação e avisos de escopo/custo | Parcial; fontes, período e normalização devem ser conferidos |
| Trabalho/vagas | Geração de links para buscas e acompanhamento manual em `userStorage` | Parcial; não é feed automático de vagas confirmadas |
| Alertas/notícias | Nenhum pipeline automático identificado | Não implementado como motor global |
| Idiomas/capacitação | Conteúdo e checklists na navegação geral | Parcial |
| PWA/app | Manifest e service worker não encontrados | Não implementado |
| CI/testes | Nenhum workflow ou pacote de testes encontrado | Não implementado / não comprovado |

## 3. Arquitetura e qualidade

- Frontend atual: HTML estático com CSS/JavaScript inline; não há framework declarado.
- `index.html` concentra estrutura, estilos de várias versões e lógica de estado.
- Foram identificados muitos manipuladores inline e diversas camadas responsivas históricas.
- `familias.html` é independente e usa persistência local explícita.
- Não há módulos separados, API server-side ou camada de domínio versionada.
- Cliente Supabase inicializado no frontend com URL e chave publicável. A chave publicável não substitui RLS.
- Não há evidência versionada de Storage privado, Cron, filas, webhooks, ingestão, RAG ou painel editorial.
- Não há manifest PWA, service worker ou empacotamento Android/iOS.

## 4. Banco e segurança: limitações

O cliente aponta para um projeto Supabase. O código consulta `migration_plans` e RPCs familiares. A migração versionada cria `create_family_workspace`, protege a inserção do owner e revoga o bootstrap antigo.

Não foi possível verificar nesta sessão o schema remoto, RLS, triggers, RPCs instaladas, buckets de Storage, Auth settings, backups ou dados existentes. Uma tentativa de conexão direta ao endpoint falhou por indisponibilidade de resolução de rede no ambiente. Portanto, não se deve afirmar que RLS, autenticação ou migração estejam funcionando em produção sem testes no projeto remoto.

Não foi encontrada chave `service_role` no HTML auditado. Não expor esse segredo no frontend.

**Riscos prioritários:** validar se todas as consultas aplicam `owner_user_id`; revisar policies e grants; testar isolamento entre usuários e familiares; verificar o comportamento de `persistWorkspace()` com múltiplos perfis; não usar `familias.html` para dados reais até substituir armazenamento local por acesso autenticado e autorização efetiva.

## 5. Deploy

- Projeto Vercel `rota-global` conectado ao repositório `thannth75/rota-global`.
- Projeto: `prj_iG7jm1maUE5XjpAWJGkBQti7XHT0`.
- Team: `nathanpires755-4642s-projects` (Hobby).
- Domínios encontrados: `rota-global-umber.vercel.app` e `rota-global-nathanpires755-4642s-projects.vercel.app`.
- Deploy de produção mais recente consultado está `READY`.
- Logs indicam saída estática em `/vercel/output`, com conclusão rápida. `READY` comprova publicação, não valida os fluxos funcionais.
- A listagem de variáveis de ambiente do projeto Vercel não retornou variáveis; a configuração Supabase está embutida no HTML.
- SSO está habilitado para domínios de preview, exceto domínios customizados.
- Não há configuração de build/teste ou workflow no GitHub.

## 6. As 18 referências visuais

Foram conferidas as 18 imagens anexadas: login; onboarding; dashboard; diagnóstico/score; explorar países; detalhe de país; comparar países; comparar cidades; planejamento financeiro; simulador de custos; trabalho/oportunidades; rota/cronograma; família; documentos; idiomas; apoio/bolsas; notificações/alertas; configurações/privacidade.

Direção visual obrigatória: verde profundo `#24352D`, verde oliva `#64764A`, off-white `#F4F1E8`, branco, sidebar verde, busca/perfil/notificações no cabeçalho e cards claros com indicadores. A aplicação atual usa paleta azul (`#3157d5`, navy) e ainda não corresponde às referências.

## 7. Motor global de atualização

Não foram encontrados cadastro de fontes, agendamento Cron, Edge Functions, RSS/Atom/sitemap monitorados, pipeline de documentos oficiais, hash/diff de versões, estados editoriais, RAG, notícias alimentadas por alterações verificadas, fila de falhas, painel administrativo de fontes ou notificações derivadas de atualizações oficiais.

Logo, o motor global descrito no prompt mestre está **não implementado no repositório auditado**. O conteúdo atual é material informativo estático com links oficiais e deve ser preservado como referência inicial, não anunciado como atualizado automaticamente.

## 8. Plano recomendado

### Fase 0 — proteção e inventário
- Criar branch separada para modernização.
- Fazer backup/export seguro do Supabase e documentar schema/RLS/Storage antes de migrações.
- Catalogar telas, componentes, estado e dependências.
- Estabelecer baseline visual e testes de navegação.

### Fase 1 — confiabilidade
- Adicionar README, configuração reproduzível, validação HTML/JS, lint e testes de fumaça.
- Corrigir IDs duplicados, handlers e camadas CSS redundantes gradualmente.
- Garantir persistência, isolamento, estados de erro/rede e prevenção de sobrescrita.

### Fase 2 — design system e 18 telas
- Alinhar o layout às referências sem remover funcionalidades.
- Centralizar tokens e componentes.
- Entregar desktop e mobile/PWA consistentes.
- Não usar números fictícios como dados reais.

### Fase 3 — onboarding, diagnóstico e score
- Definir modelo versionado das respostas.
- Calcular preparação pessoal com pesos 25/20/20/15/10/10.
- Separar preparação, viabilidade da rota e estabilidade no destino.
- Dados ausentes permanecem desconhecidos, nunca contam como requisito atendido.

### Fase 4 — países, rotas e cidades
- Preservar dossiês existentes e acrescentar fonte, vigência, data de consulta/revisão e confiança.
- Distinguir fonte oficial, dado de mercado, estimativa e informação declarada pelo usuário.
- Expandir somente com cobertura pesquisada.

### Fase 5 — finanças e oportunidades
- Cobrir diferentes composições familiares e rendas irregulares.
- Registrar fonte, data e natureza de preços/câmbio.
- Separar links de descoberta de vagas confirmadas.
- Exigir elegibilidade, prazo, responsável e link original para oportunidades.

### Fase 6 — família, documentos e alertas
- Espaços familiares com papéis e privacidade individual para adultos.
- Bucket privado, URLs assinadas, RLS de Storage e auditoria.
- Notificações persistentes com deduplicação, preferências e evidências.

### Fase 7 — motor global, IA e administração
- Ingestão por APIs/RSS/sitemap/documentos conforme permitido.
- Comparação de versões, histórico e status editoriais.
- IA resume documentos recuperados; mudanças legais de alto impacto exigem validação reforçada.
- Painel admin com fontes, falhas, custos, histórico e aprovação.

### Fase 8 — app, testes e publicação
- PWA primeiro; avaliar wrappers Android/iOS após validar experiência.
- Testes E2E de autenticação, persistência, RLS, famílias, documentos, cálculos e responsividade.
- Deploy preview e checklist de aceite; não executar migração destrutiva sem backup e aprovação.

## 9. Critérios de aceite

- 18 telas com navegação real e referência visual correspondente.
- Cadastro, login, confirmação, recuperação e logout testados no Supabase.
- Persistência após refresh e em outro dispositivo.
- Isolamento entre contas e familiares testado com pelo menos duas contas.
- Storage privado sem acesso cruzado.
- Scores transparentes e documentados.
- Simuladores reproduzidos por testes.
- Conteúdo legal/oportunidades com fonte, data e status.
- Motor automático com coleta, diff, validação, publicação, histórico e retry realmente executados.
- Painel admin protegido.
- PWA e layout mobile validados.
- CI automatizada e relatório de testes.

## 10. Dependências para finalizar auditoria remota

1. Acesso de leitura ao schema/painel Supabase ou execução de consultas de inspeção.
2. Confirmar que a URL Supabase embutida no frontend é o projeto de produção correto.
3. Verificar redirect URLs, templates de e-mail e OAuth.
4. Verificar RLS, grants, funções RPC, buckets e logs.
5. Testar fluxos com duas contas, sem compartilhar credenciais na conversa.

## Conclusão

A aplicação tem valor acumulado significativo e deve ser evoluída, não apagada. Há fluxos implementados, mas não foi possível comprovar a experiência completa, a privacidade, o estado do banco remoto ou as automações. Prioridades: proteger dados, consolidar a arquitetura, alinhar as 18 telas às referências e construir o motor de informação oficial em camadas verificáveis.


## 11. Implementação iniciada na branch de modernização

Após a auditoria, foram adicionadas alterações não destrutivas nesta branch:

- `assets/rota-global-reference.css`: camada visual com verde profundo `#24352D`, oliva `#64764A`, off-white `#F4F1E8`, cards, estados de foco, acessibilidade e ajustes mobile.
- `index.html` e `familias.html`: carregam a camada visual compartilhada; o conteúdo e a lógica existentes foram mantidos.
- `manifest.webmanifest` e `assets/rota-global-icon.svg`: metadados de instalação e ícone vetorial do aplicativo.
- `service-worker.js`: cache do shell estático e fallback de navegação offline. Não intercepta chamadas cross-origin do Supabase.
- `tools/validate-static-site.py`: valida páginas, referências locais, sintaxe de scripts inline com Node e manifesto PWA.
- `.github/workflows/validate.yml`: executa validação estática em pushes e pull requests.

**Estado desta entrega:** implementação de tema compartilhado e fundação PWA/CI adicionadas ao PR #1. Ainda não foi possível confirmar a execução do workflow GitHub Actions nesta sessão; não marcar como aprovado até o job aparecer verde. A instalação PWA deve ser validada em HTTPS e navegador compatível. O cache offline cobre o shell, não torna os dados Supabase disponíveis offline.

**Fora do escopo desta etapa:** motor automático de atualizações migratórias, validação remota de RLS/Storage, integração de dados familiares e construção dos módulos ausentes. Esses itens continuam pendentes e não são simulados por esta entrega.


### CI executada após a implementação inicial

- GitHub Actions run: `46696320776`
- Workflow: `Validate Rota Global`
- Job `static-validation`: **success**
- Verificações aprovadas: páginas HTML presentes, referências locais de assets, sintaxe dos scripts JavaScript inline via `node --check`, manifesto PWA e assets obrigatórios.

Esse resultado valida a camada estática; não substitui testes em navegador, testes E2E, testes de autenticação, RLS, Storage ou validação de dados reais.


## 12. Central de atualizações migratórias oficiais

Foi implementada uma primeira versão operacional do coletor e do painel de atualizações:

- `tools/collect-immigration-updates.py` coleta metadados e links originais de fontes governamentais.
- `.github/workflows/immigration-updates.yml` agenda a coleta a cada seis horas e permite execução manual.
- `data/immigration-updates.json` armazena os registros, data de coleta, estado de cada fonte e última coleta bem-sucedida.
- `index.html` contém a aba "Atualizações oficiais", filtros por país, pesquisa, links primários e avisos de dados preservados.
- `service-worker.js` usa estratégia network-first para o feed, evitando manter a lista antiga indefinidamente no cache.

### Resultado observado em 01/12/2026

- Canadá / IRCC: 30 publicações coletadas.
- Reino Unido / UKVI: 20 publicações coletadas.
- Portugal / AIMA: indisponível no coletor por falha de validação TLS do endpoint oficial.
- Estados Unidos / Department of State: indisponível no coletor por resposta HTTP 403.
- Coleta total: 50 publicações em duas fontes operacionais.
- A coleta automatizada concluiu com sucesso e publicou o arquivo atualizado na branch de modernização.

**Limite desta entrega:** o painel apresenta publicações e metadados originais. Ele não declara que cada notícia é uma mudança legal vigente e não gera interpretação migratória por IA. A IA fundamentada, a classificação jurídica com evidência, a cobertura de mais países e a resolução dos dois bloqueios permanecem pendentes.

O checklist vivo de entregas e pendências está em `PROJECT_STATUS.md`.


## 13. Evolução visual após auditoria — 01/12/2026

A branch de modernização agora inclui uma primeira camada de shell alinhada à apresentação conceitual:

- Sidebar verde profundo com marca, agrupamento de módulos, ícones, estados ativos e CTA.
- Cabeçalho desktop com busca global funcional, acesso às atualizações e perfil.
- Navegação mobile compacta com Início, Rota, Países e menu expandido.
- Perfil e controles familiares movidos para os módulos correspondentes, sem remover campos nem ações.
- Dashboard com hero do plano e indicadores em grade responsiva.
- Diretório de países com pesquisa de texto.
- Comparador de países que clona os dossiês existentes para comparação lado a lado, preservando links oficiais e sem criar métricas ausentes.
- A página de cidades já contém campos editáveis para comparação mensal de duas cidades; a tela de planejamento financeiro mantém os campos e cálculos existentes.

**Fidelidade ainda incompleta:** o conteúdo e a estrutura interna das 18 telas não reproduzem integralmente os mockups. Faltam onboarding, diagnóstico/score estruturado, páginas completas de detalhes por país, comparador de países com critérios normalizados, simulador migratório separado, vagas verificadas, rota Gantt, documentos/validade com upload, benefícios, notificações personalizadas e configurações/privacidade. Também faltam testes E2E em navegador e verificação remota do Supabase/RLS/Storage. Não declarar o produto finalizado até esses itens serem implementados e validados.
