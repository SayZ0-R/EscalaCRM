# Progresso do Escala CRM

## 17/12/2026 · entrega local do vendedor após a auditoria

O usuário priorizou o fluxo educacional individual e confirmou que a instituição recebe os pagamentos. Implementados catálogo com leitura local de prints, proposta PNG com desconto e parcelas, cadastro reserva de uso único, revisão e matrícula interna. Removido o lançamento de recebimento do aluno pelo vendedor. Mantidas as comissões, vendas e dados antigos. O banco continua SQLite individual, sem migração da base real. Veja [guia, exemplos e próximos perfis](docs/VENDEDOR.md).

O assistente passou a distinguir a meta de taxa e os exemplos de cinco cursos. A fila evita contatos marcados sem interesse e algumas recusas diretas. Ainda falta proteção estruturada para todas as formas de recusa, datas e múltiplas negociações por aluno. A etapa permanece em espera quando há uma venda pendente além da concluída.

Build, ESLint, tipagem, 42 testes em sete arquivos e sete cenários no Chrome aprovados, incluindo leitura local de imagem sintética, download da proposta, cadastro em 390 px, bloqueio de reenvio, confirmação de matrícula e venda sem baixa. A auditoria npm não indicou vulnerabilidades conhecidas. Sem publicação externa. Link para outro aparelho, matrícula no sistema acadêmico, autenticação e perfis compartilhados permanecem pendentes. O registro anterior descreve a versão antes dessas mudanças.

## 17/12/2026 · auditoria e planejamento, versão instalada 0.1.0

**Situação.** Etapa documental concluída. Aguardando aprovação do planejamento para iniciar 0.1.1. Nenhuma implementação, alteração de regra, migração, publicação ou contratação nesta revisão. Build e testes regeneraram arquivos transitórios em dist/ e test-results/.

**O que foi verificado.** Leitura do projeto, documentação, dependências e esquema local. Lint, typecheck, build, 35 testes de Vitest e seis cenários Playwright no Chrome passaram. A consulta npm audit não reportou vulnerabilidade conhecida. Houve revisão visual desktop e móvel e exercícios adicionais com dados fictícios. Na API em memória, o lote de 2.000 registros foi aceito, a repetição foi rejeitada e a reversão preservou a ficha alterada.

**Pendências comprovadas.** A fila pode recomendar clientes sem interesse. O assistente pode ignorar uma recusa, sugerir outro destinatário, interpretar 10% como R$ 10 ou cinco cursos como R$ 5 e filtrar “depois” pelo próprio dia. Uma venda concluída pode ocultar a segunda pendente na fila. Comissão recebida é um total manual sem trilha de ajustes. O simulador e as faixas retroativas passaram nos exemplos verificados.

**Limites.** Acesso local sem senha, transferência do espaço inteiro e teto de 25 MiB, anexos incluídos. Isolamento remoto, IA real e WhatsApp oficial ainda dependem de homologação. Usar dados fictícios nos ensaios.

**Próxima meta proposta.** A1–A4 do [backlog](BACKLOG.md), começando pelas regressões de recusa e interpretação. O planejamento completo está no [roadmap](ROADMAP.md). A [auditoria](docs/PROJECT_AUDIT.md) inclui o quadro de progresso por módulo, as decisões em aberto e as hipóteses de esforço. Ver [matriz](docs/FEATURE_MATRIX.md) e [testes](docs/TEST_STRATEGY.md) para reproduzir as constatações.

### Mapa dos documentos desta revisão

| Finalidade | Arquivos |
| --- | --- |
| Produto e experiência | [Especificação](docs/PRODUCT_SPEC.md) e [interface](docs/DESIGN_SYSTEM.md) |
| Engenharia | [Arquitetura](docs/ARCHITECTURE.md), [dados](docs/DATABASE.md) e [regras](docs/BUSINESS_RULES.md) |
| Serviços e dados | [IA](docs/AI_STRATEGY.md), [WhatsApp](docs/WHATSAPP_INTEGRATION.md), [segurança](docs/SECURITY.md) e [custos](docs/COSTS.md) |
| Evolução | [Orientações de manutenção](AGENTS.md), [operação anterior](docs/OPERACAO.md) e [integrações anteriores](docs/INTEGRACOES.md) |

O registro de 16/12 abaixo descreve a primeira implementação. O diagnóstico posterior detalha o que a suíte original não cobria.

## 16/12/2026 · versão 0.1.0

A pasta selecionada estava vazia, sem implementação, documentos ou histórico Git. Com a confirmação do usuário, a primeira versão foi criada a partir do planejamento recuperado na conversa “CRM inteligente para leads”. Os demais projetos do computador foram preservados.

### Implementado

A aplicação tem 15 telas com rotas próprias. O painel usa dados persistidos e aceita filtros de período. O cadastro de leads inclui histórico, conversas, anexos e acompanhamento comercial. O funil permite mover contatos e exige confirmação financeira para concluir uma venda. A importação permite corrigir registros, exportar e desfazer o lote com preservação das alterações posteriores.

Vendas e pagamentos alimentam os relatórios, a comissão e as metas. As alíquotas são retroativas, com versões futuras e simulação de ganho adicional. O assistente funciona com consultas locais. Há integrações opcionais de Supabase, OpenAI e webhook da Meta.

### Correções verificadas durante a implementação

- Caminho de importação da fonte Inter e separação dos pacotes de gráficos e bibliotecas do frontend.
- Foco da busca global e tratamento de Enter ao abrir a ficha pelo teclado.
- Tabela de últimas vendas no celular, legibilidade dos gráficos e estilo do indicador de meta.
- Conflito entre edições de duas sessões, associação de pendências e bloqueio de venda duplicada.
- Telefone e WhatsApp idênticos no mesmo cadastro, incluindo planilhas com uma única coluna de WhatsApp.
- Compatibilidade da exportação com a nova API XLSX e correção de dependências apontadas pela auditoria.
- Preservação do cabeçalho de origem pelo proxy do Vite e separação do cache usado nos testes do servidor de desenvolvimento.

### Validações

| Verificação | Resultado |
| --- | --- |
| TypeScript estrito, Vite e compilação do servidor | Aprovados |
| ESLint | Aprovado |
| Vitest e React Testing Library | 35 testes em 6 arquivos |
| Playwright em Google Chrome | 6 cenários, incluindo proxy Vite e build de produção |
| Auditoria npm | Nenhuma vulnerabilidade conhecida reportada no momento da verificação |
| SQLite | Reabertura do arquivo, cópia consistente, verificação e leitura da cópia |
| Revisão visual | Painel vazio e preenchido, comissões, leads no tema claro e layout móvel |
| Acesso local | API e páginas responderam com HTTP 200 nas portas 4310 e 5173 durante a verificação |

A suíte de navegador inclui o cenário de R$ 19.440,00 mais R$ 810,00, com ganho de R$ 664,20. O teste de importação cobre CSV, correção, exportação e reabertura em XLSX e preservação do lead editado ao desfazer. Outros cenários cobrem movimentação no funil, cancelamento da confirmação, perda, consulta ao assistente, agenda, estorno, edição concorrente e navegação nas 15 rotas a 390 px.

### Limites de validação

Os testes externos usaram respostas simuladas, contas fictícias e assinaturas geradas localmente. Nenhum banco Supabase foi alterado, nenhuma mensagem foi enviada e nenhuma chamada paga à OpenAI foi feita. A base local iniciou com zero leads e zero vendas. Consulte [as pendências](ROADMAP.md) e [a configuração das integrações](docs/INTEGRACOES.md).

## OCR de leads em demonstração

Demonstração de importação de leads por print com OCR local em português. Use nome e telefone brasileiro com DDD por linha. Confira e corrija os dados antes da confirmação. Validado no Chrome com dois contatos fictícios, sem API externa. Layouts complexos e fotos reais ainda exigem avaliação.

## Colar dados da planilha

Importação por colagem de células em Importação inteligente. Com títulos, o CRM usa o mapeamento da planilha. Sem títulos, sugere nome, telefone e e-mail. Confira as colunas antes de confirmar. Teste em Chrome com banco em memória validou dois cadastros, exclusão de duplicado do lote e leitura sem cabeçalho.

Corrigida a colagem com primeira linha incompleta. Células ausentes ficam vazias para revisão. Cobertura em pastedSheet.test.ts e paste.spec.ts.

## Revisão de origens e certificadoras

Na revisão de leads, linhas de origem reconhecidas ficam fora do cadastro e podem preencher Origem. O catálogo distingue colunas de curso, certificadora e valor. Linhas ambíguas exigem inclusão manual. A análise usa regras locais e pode errar em layouts desconhecidos. Validação com dados fictícios em reading.test.ts e reading.spec.ts. Passaram 48 testes unitários e 10 cenários no Chrome.

A importação separa o botão Abrir do número de WhatsApp e identifica erros do telefone e do WhatsApp separadamente. Teste de regressão em business.test.ts.

## Encarte Nossos Cursos
OCR por regiões do encarte completo em quatro colunas. A quarta coluna superior continua a SEI. Tipo, certificadora e horas são opcionais e editáveis. A identificação usa nome, tipo e certificadora. Ofertas antigas sem esses dados continuam separadas. O teste com CATALOG_IMAGE em banco temporário leu 66 técnicos e 33 sequenciais. Outros desenhos usam o leitor de listas.

## Reserva por lead, curso e preço
Em Reservas e matrículas, clique em **Gerar reserva de matrícula**, escolha o lead e o curso, confira o preço combinado e clique em **Gerar reserva**. Copie o link antes de fechar ou abra **Testar formulário**. Na demonstração, o link só funciona neste computador, por 72 horas e uma única vez. Use dados fictícios. O aluno vê a organização, o curso e o preço. A resposta fica pendente de conferência e não cria uma venda.

## Formulário de inscrição
O formulário local pede nome completo, CPF, RG, órgão emissor, nascimento, estado civil, filiação opcional, cidade e UF de nascimento, e-mail, telefone, endereço, CEP e autorização. O curso vem da reserva. O formato do CPF e do CEP é conferido sem consulta externa. Use apenas dados fictícios. A resposta é salva no banco local e fica em **Ver dados da inscrição**. A prévia /reserva#previa tem envio desativado.
