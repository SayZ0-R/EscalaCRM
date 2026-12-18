# Matriz de funcionalidades · 0.1.0

## Atualização do vendedor após a auditoria

| Recurso | Estado | Evidência |
| --- | --- | --- |
| Venda sem cobrança, faturamento e comissão | Implementado e validado | tests/seller.test.ts e tests/education.spec.ts. Valores legados preservados. |
| Assistente de catálogo, print ou foto e revisão | Implementado parcialmente | OCR local testado em imagem sintética. Listas reais e diferentes layouts ainda exigem avaliação. |
| Proposta PNG e reaproveitamento na venda | Implementado e validado | tests/education.spec.ts, edição de preço, desconto e parcelas. |
| Cadastro reserva e matrícula interna | Implementado e validado localmente | Formulário a 390 px, retorno ao CRM, uso único e confirmação. |
| Link pela internet e envio à instituição | Não implementado | Requer ambiente isolado, autorização, requisitos e integração oficial. |
| Gerência, marketing e distribuição | Não implementado | [Modelo de acesso proposto](VENDEDOR.md). |
| Assistente e filtro comercial | Implementado parcialmente | Cobertura de taxa, quantidade, recusa direta e cliente ausente. Ainda falta tratamento abrangente das solicitações. |

## Registro histórico

Auditoria de 17/12/2026. Os códigos PR remetem à [especificação](PRODUCT_SPEC.md). A classificação se aplica ao comportamento delimitado em cada linha. As referências são caminhos a partir da raiz. [Método e testes](TEST_STRATEGY.md) e [tarefas](../BACKLOG.md).

| Código | Classificação | Critério |
| --- | --- | --- |
| V | Implementado e validado | Fluxo executado com resultado verificado no escopo local indicado. |
| P | Implementado parcialmente | Há lógica ou persistência, com requisito ainda descoberto. |
| I | Apenas interface visual | A apresentação por si só não executa a operação descrita. |
| F | Implementado com problemas | Comportamento incorreto reproduzido. |
| N | Não implementado | Ausente na versão inspecionada. |
| E | Dependente de integração externa | Há código de integração, mas o efeito depende da homologação no serviço. |
| X | Não foi possível validar | Evidência insuficiente para afirmar que o fluxo funciona. |

Nenhum fluxo completo foi classificado como I. As etiquetas de integração refletem configuração local. A saúde real do provedor é uma função ausente. V não equivale a aprovação para produção.

## Interface, cadastro e organização

| PR | Recurso | Estado | Evidência e limite | Destino |
| --- | --- | :---: | --- | --- |
| 22 | Navegação em 15 rotas, temas, busca Ctrl+K e Escape | V | src/Shell.tsx, tests/ui.test.tsx e tests/crm.spec.ts. Chrome, 390 px e desktop | preservar |
| 22 | Teclado completo, leitor de tela, toque e outros navegadores | X | Sem avaliação assistiva ou matriz de dispositivos físicos | QA2 |
| 01 | Faturamento, comissão, vendas, ticket, série, curso, lista recente, retornos e prioridades | V | src/Dashboard.tsx, painel preenchido e teste de venda. Dados da base local | preservar |
| 01 | Escopo dos indicadores | P | Dashboard.tsx, GoalRing usa mês atual mesmo com outro intervalo. Confere o mês no título, mas pode confundir. Recebidos e pendências ficam em outras telas | F4 |
| 02 | Comparação e gráficos por meio, metas, origem, perda e etapa | P | Comparativo resumido e vendas por curso já existem. Faltam demais distribuições e recortes | R1 |
| 03 | Criar, encontrar e editar ficha, normalizar telefone | V | src/Leads.tsx, shared/model.ts, tests/business.test.ts e crm.spec.ts | preservar |
| 03 | Profissão, duração, produto, condições estruturadas | P | shared/model.ts, leadForm. Experiência, área, curso, categoria, objeção e preço disponíveis. Sem oferta ligada | C2 |
| 04 | Arquivo, restrição de exclusão e ações coletivas | P | server/actions.ts e src/Leads.tsx. Arquivar, restaurar e trocar etapa têm lógica. Falta cobertura integral dos comandos coletivos e pessoais | C3 |
| 04 | Filtros, seleção, colunas, tabela e cartões | P | src/Leads.tsx. Paginação local e preferências salvas no navegador. Falta ordenar a lista por relevância | C3 |
| 04 | Histórico e anexos na ficha | P | src/Leads.tsx, server/actions.ts. Eventos, mensagens e documentos do lead. Sem cofre ou comprovante por venda | S2, C1 |
| 04 | Bloqueio de telefone duplicado inclusive arquivados | V | tests/business.test.ts e importação repetida. Contato secundário não autoriza reaproveitar número de terceiro | preservar |
| 04 | Mescla revisável de clientes | N | Não há comando de combinação em shared/model.ts | C3 |
| 05 | CSV, mapeamento, correção, XLSX, histórico, desfazer seletivo | V | src/Importer.tsx, shared/imports.ts, tests/crm.spec.ts e ensaio de 2.000 linhas na API | preservar |
| 05 | Seleção e compreensão da prévia | F | Prévia de três linhas, uma válida. Inválida e duplicada aparecem selecionadas, mas não entram. Colunas exigem rolagem | I1 |
| 05 | Progresso por lote e relatório de erros exportável | N | Existem contagens e avisos. Sem arquivo de rejeições ou progresso por etapa | I1 |
| 06 | Colar, arrastar e selecionar imagem para extração | E | src/Importer.tsx e server/intelligence.ts. Teste de SDK simulado, sem OCR homologado | I2 |
| 06 | Cobertura dos campos da captura | P | Esquema de seis campos e indicador de revisão por registro. Faltam datas, observações e incerteza por campo | I2 |
| 06 | Sincronizar painel de origem | N | Fornecedor, identificadores e API não identificados | I3 |
| 07 | Mover por seletor, cancelar conclusão, marcar perda | V | tests/crm.spec.ts e tests/business.test.ts. Regras de venda no servidor | preservar |
| 07 | Arraste real por mouse ou tela sensível ao toque | X | src/Leads.tsx contém manipuladores. Teste automatizado usa seletor | O1 |
| 07 | Etapas personalizáveis, cartões, totais | P | Nove etapas iniciais em shared/model.ts. Falta documentação como padrão, objeção e recomendação no cartão | O1 |
| 07 | Mais de uma negociação para o mesmo cliente | F | server/actions.ts, venda confirmada prevalece sobre a segunda pendente e tira a ficha da fila | C1 |
| 11 | Prioridades por etapa, tarefa, objeção, nota e valor | F | shared/model.ts, priorities inclui desinteresse e chama qualquer tarefa de retorno solicitado | A1, A3 |
| 11 | Onze categorias completas, contexto, justificativa e avaliação | P | src/Leads.tsx, Opportunities usa heurísticas e atalhos. Sem avaliação ou classificação completa | O3, AI2 |
| 12, 20 | Criar retorno, listar por dia e status, compromissos | V | src/Activity.tsx, server/actions.ts, Playwright e rejeição de follow-up sem lead | preservar |
| 12, 20 | Reagendar, concluir, reabrir, cancelar, tipos e calendário | P | Há edição, alternância e remoção. Faltam cancelamento com estado, semana, mês, filtros e tipos especializados | O2 |
| 21 | Sino e notificações configuráveis | P | src/Shell.tsx calcula pendências até hoje. Faltam preferências, eventos e caixa persistente | O2 |

## Conversas e inteligência comercial

| PR | Recurso | Estado | Evidência e limite | Destino |
| --- | --- | :---: | --- | --- |
| 08 | Registrar texto manual com direção e recuperar na ficha | V | src/Activity.tsx e tests/crm.spec.ts. Registro local sem envio | preservar |
| 08 | Colar transcrição com autores, datas originais e separação por negociação | P | Texto livre recebe hora de cadastro em server/actions.ts. Perde referência temporal | O2 |
| 08 | Abrir WhatsApp com número e rascunho | X | Link em src/Leads.tsx. Sem teste de entrega ou abertura autenticada em aparelho corporativo | W1 |
| 08 | Assinatura e repetição do evento local de texto | V | server/webhook.ts, tests/integrations.test.ts e business.test.ts, eventos sintéticos | preservar |
| 08 | Receber evento real do número de teste | E | SQLite apenas, texto de contato ativo conhecido. Sem callback público homologado | W1 |
| 08 | Coexistência, histórico, ecos, mídia, envio oficial e várias contas | N | Não há inscrição incorporada nem associação por organização | W2, W3 |
| 09 | Diagnóstico por modelo externo, evidência e cache | E | tests/ai.test.ts, server/intelligence.ts. Testes simulados validam estrutura e trecho. Sem avaliação de qualidade real | AI2 |
| 09 | Evidência por afirmação e atualização da análise | P | shared/model.ts, src/Leads.tsx. Sem garantia de suporte a cada campo, validade após nova mensagem ou dados faltantes explícitos | AI2 |
| 10 | Consulta local simples de faturamento e próxima faixa | V | server/intelligence.ts e tests/crm.spec.ts. Consultas restritas | preservar |
| 10 | Interpretação de taxa, quantidade, dia, preço e pagamento | F | Ensaios do diagnóstico. Primeiro número vira preço, igualdade substitui depois de, filtros podem retornar clientes alheios | A2, A3 |
| 10 | Seleção externa de consultas | E | queryPlan e lookup limitam ferramentas. SDK simulado. Reutiliza interpretação local com as mesmas limitações | A2, AI2 |
| 10 | Alterações com confirmação pelo assistente | N | Sem ferramenta transacional conversacional | AI3 |
| 12 | Proteção de recusa em todas as telas, retornos e API | N | Não há estado persistente dedicado de proibição de contato | A1 |
| 12 | Data sugerida a partir da conversa e confirmação | P | analysisSchema prevê returnDate. Falta converter evidência em sugestão segura de agenda | O2, AI2 |
| 13 | Sugestão local para destinatário específico | F | server/intelligence.ts usa até três contatos prioritários quando o nome não confere | A1, A3 |
| 13 | Identidade, tons e categorias | P | Perfil aceita nome e organização. Há texto simples e sugestão do diagnóstico. Sem catálogo de tons e política de preços | AI1 |
| 14 | Base institucional versionada | N | Ausente de Workspace. Documentos atuais pertencem a contatos | AI1 |

## Financeiro e infraestrutura

| PR | Recurso | Estado | Evidência e limite | Destino |
| --- | --- | :---: | --- | --- |
| 15 | Venda, desconto, parcelas, confirmação, bloqueio de duplicação e estorno | V | shared/finance.ts, server/actions.ts, tests/finance.test.ts, business.test.ts, crm.spec.ts | preservar |
| 15 | Oferta por produto, negociação e comprovante próprios | N | A venda liga ao lead e guarda texto livre. Anexos ficam na ficha | C1, C2 |
| 15 | Caixa, parcelas e conciliação | P | totals acompanha recebido e saldo por venda. Não liquida parcelas por data. Branco em confirmação presume quitação | F1 |
| 16 | Cálculo retroativo, limites, ganho adicional, regra futura | V | tests/finance.test.ts, business.test.ts e conferência de R$ 25 mil | preservar |
| 16 | Histórico e comissão paga | P | src/Commercial.tsx mostra evolução. server/actions.ts substitui valor mensal sem trilha de pagamentos | F2 |
| 16 | Política configurável de base e alerta automático ao cruzar faixa | N | Só as taxas são configuráveis. Simulador manual disponível | F2, F3 |
| 17 | Metas de receita anual, mensal e comissão mensal | V | src/Commercial.tsx, server/actions.ts e registro de metas em crm.spec.ts | preservar |
| 17 | Metas por produto, quantidade, período, dias úteis e cálculo reverso | N | Quantidade estimada pelo ticket para a meta de receita já existe. Falta planejamento reverso | F3 |
| 18 | Projeção mensal e cenários explicados | P | src/Commercial.tsx extrapola dias corridos. Sem cenários calibrados ou avaliação de suficiência | R2 |
| 19 | Relatório de vendas, filtros, CSV | P | src/Commercial.tsx e src/export.ts. Resumo por período e tabela filtrada podem representar recortes diferentes | F4 |
| 19 | Relatórios comerciais, narrativa, PDF e Excel financeiro | N | Exportação XLSX atual é de leads | R1, R2 |
| 22 | SQLite, reabertura, cópia e conflito 409 | V | server/store.ts, tests/backup.test.ts e tests/business.test.ts | preservar |
| 22 | Login e isolamento real por usuário Supabase | E | src/main.tsx, server/store.ts, docs/supabase.sql e teste remoto simulado | S3 |
| 22 | Recuperação de senha na aplicação, organizações e permissões | N | Perfil org é rótulo. Local sem senha. Sem fluxo de recuperação ou associação de equipe | S1, S3 |
| 22 | Restauro operacional, carga simultânea e rede externa | X | Reabertura de cópia testada. Sem simulação de desastre ou carga real | S1, QA1 |
| 22 | Custos e disponibilidade de serviços | P | src/Activity.tsx mostra configuração e tokens, sem teste ativo de saúde, tarifa ou limite financeiro | AI4 |
| 22 | Assinaturas, cotas e suporte comercial | N | Ausência de planos e cobrança no modelo | B1, B2 |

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
