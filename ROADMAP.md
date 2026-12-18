# Plano de evolução

## Direção atual definida pelo usuário

O [fluxo do vendedor](docs/VENDEDOR.md) tem prioridade. A instituição é responsável pelos pagamentos. Baixa financeira do aluno, conciliação de caixa e cobrança pelo vendedor saem do escopo. Manter faturamento por vendas confirmadas, comissão e condições negociadas. O primeiro incremento incorpora curso por imagem, proposta PNG e cadastro reserva com matrícula interna. Depois da validação individual, evoluir para organização com vendedor, gerente e marketing. O formulário acessível pela internet depende de uma camada pública protegida e separada do CRM. O registro de planejamento abaixo é histórico para esses tópicos.

## Roteiro proposto em 17/12/2026

A versão instalada é a 0.1.0. Os números abaixo organizam **entregas futuras**, sem previsão de calendário. [Diagnóstico e esforço por módulo](docs/PROJECT_AUDIT.md) · [Backlog detalhado](BACKLOG.md) · [Testes](docs/TEST_STRATEGY.md).

A sequência preserva o que já existe. Inserimos 0.1.1 porque duas falhas afetam decisões do consultor hoje. A revisão das planilhas entra cedo para reduzir retrabalho no painel externo. Funil, agenda e comissão básicos já existem e serão estendidos. Segurança acompanha cada entrega. A validação externa depende de ambiente autorizado e pode ocorrer separadamente. Não iniciar implementação até aprovação do planejamento.

P0 é essencial ao funcionamento seguro da entrega. P1 é alta prioridade. P2 é melhoria importante. P3 é evolução futura. A complexidade indica diversidade de módulos, risco de migração e dependência externa. Em todas as versões exigir revisão do código alterado, tipagem, lint, testes, build, verificação do fluxo aplicável, documentação e evidência do aceite. Um teste simulado encerra a verificação do adaptador, deixando a homologação real em aberto.

### 0.1 · Fundação local observada

- **Objetivo e escopo.** Registrar a base individual existente. React, navegação, temas, atalhos, API, regras, persistência local e backup. Autenticação remota opcional ainda sem homologação.
- **Dependências e arquivos.** Node 24+, npm, Chrome, package.json, src/main.tsx, src/Shell.tsx, src/core.tsx, server/api.ts, server/store.ts, shared/ e tests/.
- **Complexidade média · P0.** Riscos de acesso local sem senha, conflito global e estado inteiro em uma linha.
- **Aceite e testes.** Abrir as 15 rotas, persistir cadastro e venda, desfazer importação sem perder edição, verificar backup e conflito 409. Suíte de 35 testes e 6 cenários aprovada nesta revisão.
- **Saída.** Referência local verificada com falhas catalogadas. Não usar este marco como liberação para dados corporativos ou SaaS.

### 0.1.1 · Respostas confiáveis e respeito à recusa

- **Objetivo e escopo.** A1–A4. Impedir sugestão comercial proibida, resolver destinatário e filtros, interpretar valores, unidades, percentuais e datas sem suposições.
- **Dependências e arquivos.** Aprovação do planejamento, dados sintéticos e regras já existentes. shared/model.ts, shared/finance.ts, server/actions.ts, server/intelligence.ts, src/Leads.tsx, src/Activity.tsx, src/Dashboard.tsx e tests/. Compatibilidade aditiva para espaços antigos.
- **Complexidade média · P0.** Riscos de bloqueio indevido, reativação acidental e correção só no caminho local.
- **Aceite e testes.** A recusa persiste após recarga. Nenhum rascunho para destinatário incerto. R$ 560 para chegar a 10% quando já há R$ 19.440. Cinco cursos a R$ 810 somam R$ 4.050. “Depois” exclui o dia de corte. Testar modelo simulado, consulta local, API e Chrome.
- **Saída.** Todos os casos A1–A4 documentados e aprovados, sem alteração financeira pela consulta. Manter o simulador e a abertura manual para contatos permitidos.

### 0.2 · Gestão comercial e preparo do piloto

- **Objetivo e escopo.** S1, S2, D1, C1–C3, I1. Proteger a base, separar negociações, vincular ofertas, melhorar ficha, mescla e importação revisável.
- **Dependências e arquivos.** 0.1.1, titular do piloto, formato do painel, identificação de preços autorizados e destino de arquivos. shared/model.ts, shared/imports.ts, server/store.ts, server/actions.ts, server/backup.ts, src/Importer.tsx, src/Leads.tsx e src/Commercial.tsx.
- **Complexidade alta · P0 para integridade e P1 para ergonomia.** Riscos de misturar compras, reabrir contato recusado, perder anexo ou histórico.
- **Aceite e testes.** Migrar e restaurar cópia legada, importar 2.000 linhas com revisão, testar mescla e repetição. Manter venda confirmada e nova pendência independentes. Conferir R$ 810 à vista e 12 × R$ 75.
- **Saída.** Jornada do cadastro à venda preservada, sem perda de dados. Piloto com informações reais somente quando acesso, privacidade e recuperação forem validados e autorizados. Se houver equipe, antecipar D2 e S3.

### 0.3 · Inteligência financeira

- **Objetivo e escopo.** F1–F4. Conciliação por parcela, caixa, comissão paga, políticas versionadas, metas reversas, saltos, projeção básica e recortes consistentes.
- **Dependências e arquivos.** C1, C2 e decisão comercial sobre liquidação, estornos e períodos fechados. shared/finance.ts, shared/dates.ts, shared/model.ts, server/actions.ts, src/Commercial.tsx, src/Dashboard.tsx e src/export.ts.
- **Complexidade alta · P0 para apuração e P1 para planejamento.** Riscos de dupla contagem, alterar mês antigo e confundir faturamento com caixa.
- **Aceite e testes.** Tabela financeira obrigatória inteira, vigência, estorno entre meses, parcela, arredondamento e relatórios conciliados. Validar R$ 664,20 de ganho e meta de R$ 3 mil sob a convenção aprovada.
- **Saída.** Conferência independente dos exemplos e de um fechamento sintético completo, divergência zero em centavos, aprovação da política. Marco recomendado de MVP individual após as salvaguardas aplicáveis.

### 0.4 · Automação administrativa

- **Objetivo e escopo.** I2, I3 e AI4 para consumo externo. Capturas multilinha revisáveis, qualidade da extração e estudo de integração de origem.
- **Dependências e arquivos.** I1, S2, exemplos sintéticos do layout, orçamento e provedor autorizados para teste externo. src/Importer.tsx, shared/imports.ts, server/intelligence.ts, server/api.ts e tests/ai.test.ts.
- **Complexidade média a alta · P1, API do painel P3.** Riscos de inventar telefone, enviar dado indevido, custo e falha do fornecedor.
- **Aceite e testes.** Colagem, arraste e seleção, imagem ilegível e múltiplos registros. Corrigir e desfazer pela prévia comum. Medir precisão por campo, latência e custo com amostra aprovada. Testar indisponibilidade.
- **Saída.** Nenhuma gravação sem revisão. Liberar extração real apenas após homologação. Registrar viabilidade do painel sem bloquear planilhas. Se a origem só fornecer prints, antecipar a prova de imagem.

### 0.5 · Organização comercial

- **Objetivo e escopo.** O1–O3. Funil por negociação, documentação, retornos de origem conhecida, agenda ampliada, fila de oportunidades e notificações pessoais.
- **Dependências e arquivos.** A1, C1, pagamentos de F1 para alertas financeiros. shared/model.ts, shared/dates.ts, server/actions.ts, src/Activity.tsx, src/Leads.tsx, src/Shell.tsx e src/style.css.
- **Complexidade média · P1.** Riscos de datas presumidas, fadiga de alertas e alteração indevida em funil personalizado.
- **Aceite e testes.** Dez etapas iniciais, seletor e arraste, teclado e toque. Datas relativas com referência, recusa e cancelamento. Duplicar evento sem repetir aviso. Verificar onze categorias e avaliações.
- **Saída.** Usuário encontra e conclui os retornos do dia sem criar duplicatas ou depender de IA.

### 0.6 · Inteligência artificial contextual

- **Objetivo e escopo.** AI1–AI4. Catálogo institucional, rascunhos, diagnósticos com evidência, consultas e ações controladas com teto de custo.
- **Dependências e arquivos.** Dados institucionais aprovados, autorização de uso, exemplos rotulados, O2 e C2. server/intelligence.ts, server/api.ts, shared/model.ts, src/Activity.tsx, src/Leads.tsx e novos módulos de conhecimento, avaliação e custos.
- **Complexidade alta · P1, controle de gastos P0 e ações P2.** Riscos de inferência sem base, mistura de empresas, instruções maliciosas e gasto excessivo.
- **Aceite e testes.** Comparar com regras simples em conjunto reservado. Testar fonte expirada, recusa, falta de informação, edição após análise, orçamento, repetição e revogação. Mensurar precisão por classe e custo útil.
- **Saída.** Critérios de qualidade acordados atingidos, nenhum caso crítico reprovado e alternativa local funcional. Registrar limitações por modelo.

### Preparação compartilhada · antes de equipe ou integração remota

- **Objetivo e escopo.** D2 e S3. Modelo relacional, consultas paginadas, arquivos privados, membros, permissões, recuperação, RLS e trabalhos assíncronos.
- **Dependências e arquivos.** D1, desenho de organização, ambiente de homologação e cópia restaurável. server/store.ts, server/api.ts, src/main.tsx, docs/supabase.sql como referência legada e futuras migrações SQL sob controle de versão.
- **Complexidade alta · P0 para uso remoto.** Principais riscos são vazamento e migração incompleta.
- **Aceite e testes.** Duas organizações, sessões revogadas, acesso cruzado bloqueado em API, banco, filas e arquivos. Migrar e voltar mantendo histórico e totais. Medir carga e verificar edição com resposta limitada.
- **Saída.** Isolamento comprovado no ambiente alvo e recuperação demonstrada. Manter o modo individual disponível.

### 0.7 · WhatsApp oficial

- **Objetivo e escopo.** W1–W3. Homologar coexistência e receber conversas autorizadas, ecos e histórico disponível. Mídia e envio confirmado em fase separada.
- **Dependências e arquivos.** Número elegível, aprovação do titular, parceiro ou habilitação própria, canal HTTPS isolado, S3 e D2 para equipe. server/webhook.ts, server/api.ts, src/Activity.tsx, tests/integrations.test.ts e novos módulos de canais e fila.
- **Complexidade alta · P1, saída P2.** Riscos de desvincular dispositivos, lacunas no Windows, identidade sem telefone, custo e mudança da política.
- **Aceite e testes.** Verificar celular e Web com número de homologação, eventos assinados, repetição, interrupção, histórico negado, identidade incerta e desconexão. Comparar CRM e dispositivos.
- **Saída.** Homologação registrada por capacidade suportada. Sem elegibilidade, manter fluxo manual, marcar integração pendente e prosseguir nas áreas independentes.

### 0.8 · Análise avançada

- **Objetivo e escopo.** R1 e R2. Relatórios comerciais e financeiros, exportações, cenários e narrativa com fonte.
- **Dependências e arquivos.** C1, F1–F4, histórico adequado e definições de perda, recuperação e origem. src/Dashboard.tsx, src/Commercial.tsx, src/export.ts, shared/finance.ts e novos seletores de relatório.
- **Complexidade média a alta · P1 para relatório, P2 para previsão.** Riscos de viés, dupla contagem e falsa certeza.
- **Aceite e testes.** PDF, Excel e CSV conciliam nos mesmos filtros. Testar período vazio, histórico curto e comparação temporal reservada. Toda narrativa remete a um agregado conferível.
- **Saída.** Aprovação dos relatórios e erro histórico dos cenários documentado. Omitir previsão sem base.

### 0.9 · Estabilização

- **Objetivo e escopo.** QA1 e QA2. Revisar segurança, desempenho, experiência assistiva, custos e recuperação.
- **Dependências e arquivos.** Recursos selecionados para a oferta, perfil de carga e piloto autorizado. tests/, playwright.config.ts, server/, src/style.css e procedimentos em docs/.
- **Complexidade alta · P0 para riscos críticos e P1 para experiência.** Riscos de falhas que só aparecem sob carga, recuperação ou ambientes reais.
- **Aceite e testes.** Executar jornada completa, acessibilidade, concorrência, falhas de fornecedor, recuperação e isolamento. Medir tempos e tamanhos sob carga definida, verificar retenção e alertas.
- **Saída.** Sem defeito crítico de integridade, privacidade ou operação. Limites, plano de contingência e aceite do piloto documentados.

### 1.0 · Produto comercial

- **Objetivo e escopo.** B1 e B2. Ativação, assinatura, direitos do plano, limites, suporte, portabilidade e encerramento.
- **Dependências e arquivos.** Piloto aprovado, viabilidade financeira, termos, segurança, fornecedor de cobrança e responsáveis operacionais. Novos módulos de assinatura, rotas de conta, testes de contrato e guias em docs/.
- **Complexidade alta · P0 para prontidão e P1 para oferta.** Riscos de cobrar em duplicidade, margem insuficiente e perda de acesso indevida.
- **Aceite e testes.** Ambiente de teste do provedor com renovação, falha, reentrega, cancelamento e exportação. Conferir custo e suporte por plano. Simular reversão.
- **Saída.** Responsável aprova oferta, proteção de dados e operação. Qualquer publicação ou contratação exige decisão própria.

---

## Registro do plano inicial de 16/12/2026

Os itens seguintes preservam o escopo original. A classificação revisada na [matriz](docs/FEATURE_MATRIX.md) prevalece sobre as marcações históricas de disponibilidade. As instruções de homologação são futuras.

## Disponível na versão local 0.1

- [x] Interface em português, navegação responsiva, busca global, temas e atalhos.
- [x] API Node, validações, SQLite, cópia de segurança e controle de versão.
- [x] Leads, funil configurável, oportunidades, agenda, follow-ups e mensagens registradas.
- [x] Importação CSV e XLSX com mapeamento, validação, prévia editável, histórico e reversão seletiva. Exportação CSV e XLSX dos leads.
- [x] Vendas, descontos, parcelas, pagamentos, estornos, histórico, relatório CSV, metas, comissões retroativas e simulação.
- [x] Consultas locais do assistente e recomendações por critérios comerciais.

## Integrações implementadas para homologação

As implementações têm testes isolados. A ativação em contas reais depende das respectivas credenciais e da configuração de cada serviço.

- [ ] Validar login, isolamento e recuperação de sessão em duas contas reais do projeto Supabase de homologação. Executar docs/supabase.sql no projeto escolhido.
- [ ] Homologar extração de capturas e análise de conversas com um modelo compatível, usando dados de teste autorizados. Medir custo, qualidade e limites da conta.
- [ ] Registrar um webhook HTTPS exclusivo para a Meta e validar assinatura, duplicidade e associação de mensagens de texto.

## Próximas entregas de produto

1. Separar registros em tabelas por domínio, com migração verificável, permissões por organização e armazenamento privado de anexos. Hoje, cada usuário remoto tem um espaço independente.
2. Incluir recebimentos por data de liquidação e conciliação por parcela, além do total recebido já suportado. Definir novas bases de comissão somente com regras comerciais confirmadas.
3. Ampliar WhatsApp para múltiplos números, mídia e envio oficial sujeito a confirmação. Hoje há recebimento de texto no modo local e abertura de uma conversa por link.
4. Disponibilizar custos de IA com tabela de preços configurada e opção de provedor local. Avaliar desempenho com lotes maiores após migrar o armazenamento.
5. Antes de publicar como SaaS, validar autenticação, permissões, segurança, retenção de dados, recuperação de desastres e acessibilidade com usuários. O servidor atual é de uso local.
