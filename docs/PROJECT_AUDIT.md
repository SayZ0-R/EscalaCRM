# Escala CRM · relatório executivo e auditoria de 17/12/2026

**Em uma frase.** Já é possível importar uma lista, organizar contatos, agendar retornos, registrar vendas e conferir a comissão no computador. A prioridade é corrigir recomendações que podem levar a uma abordagem indevida ou a um planejamento financeiro errado. Usar dados fictícios até validar acesso e recuperação.

**Decisão proposta ao responsável.** Aprovar primeiro a versão 0.1.1, com itens A1–A4. Nenhuma correção de código foi aplicada nesta etapa de diagnóstico. O produto instalado permanece em 0.1.0.

[Especificação](PRODUCT_SPEC.md) · [Matriz por recurso](FEATURE_MATRIX.md) · [Roteiro por versão](../ROADMAP.md) · [Tarefas](../BACKLOG.md) · [Progresso](../PROGRESS.md) · [Evidências dos testes](TEST_STRATEGY.md)

## 1. Compreensão do produto

O consultor quer transferir dados do painel de origem uma vez, dar continuidade às conversas no celular e no computador e identificar o que fazer hoje. Ao fechar uma venda, precisa saber quanto vendeu, quanto falta receber e o efeito real na comissão do mês. A educação é o primeiro segmento. Assinatura e expansão a outras empresas vêm após validar ganho de uso, custo e segurança. O limite de produto exclui vigilância de funcionários.

## 2. Estado real

**Observado.** Projeto local em Windows, versão 0.1.0 no package.json, sem histórico Git disponível na pasta. A revisão cobriu orientações e documentação anteriores, scripts, dependências e configurações, código em src/, server/ e shared/, esquema local, SQL proposto para Supabase, testes e telas. A inspeção do banco local limitou-se à estrutura. Experimentos utilizaram bases isoladas com dados sintéticos. Não há evidência de operação comercial em produção.

**Testado.** ESLint, tipagem e build do cliente e servidor passaram. Vitest e Testing Library concluíram 35 testes em seis arquivos. Playwright concluiu seis cenários no Chrome. A consulta npm audit não apontou vulnerabilidades conhecidas nessa execução. Os ensaios adicionais identificaram problemas fora da cobertura. Os comandos e limites estão em [TEST_STRATEGY.md](TEST_STRATEGY.md).

**Não verificado.** Contas remotas reais, recuperação de senha, precisão da IA, extração real de capturas, recepção oficial da Meta, escala em rede, acessibilidade integral e operação após desastre. Sem publicação, conexão paga ou dados corporativos reais.

## 3–5. Progresso por módulo

Situação do módulo em comparação com o produto solicitado. Uma parte pode ter passado nos testes e ainda faltar cobertura de outros requisitos. A [matriz detalhada](FEATURE_MATRIX.md) classifica os recursos individualmente. Não foi calculado percentual geral porque as entregas ainda têm impactos distintos e critérios pendentes de aprovação.

| Módulo | O que já funciona ou foi observado | Limite ou ausência | Situação do conjunto |
| --- | --- | --- | --- |
| Navegação | 15 rotas, temas, atalhos e painel móvel | Testes assistivos e aparelhos reais pendentes | Implementado e validado no Chrome no escopo testado |
| Base individual | Persistência SQLite, cópia, reabertura e proteção contra gravação antiga | Sem autenticação local. Espaço inteiro por requisição | Implementado parcialmente |
| Leads | Criar, editar, pesquisar, organizar, arquivar e ligar histórico | Campos adicionais, oferta e mescla revisada | Implementado parcialmente |
| Planilhas | CSV, XLSX, mapeamento, revisão, exportação e desfazer | Seleção confusa, sem relatório de rejeições e progresso detalhado | Implementado com problemas |
| Imagens | Adaptador de captura e validação simulada | Qualidade real, campos adicionais e custo | Dependente de integração externa |
| Funil | Movimentação, personalização e confirmação da venda | Uma etapa por pessoa esconde outra negociação. Nove etapas de origem | Implementado com problemas |
| Catálogo e conhecimento | Curso e categoria em texto livre | Produtos, ofertas e fontes institucionais aprovadas | Não implementado como módulo |
| Agenda | Compromissos, retornos, filtros e lembrete de pendências | Tipos, calendário ampliado e notificações pessoais | Implementado parcialmente |
| Oportunidades | Fila por regras e ações rápidas | Inclui desinteressados e pode atribuir um pedido inexistente | Implementado com problemas |
| Vendas | Desconto, parcelas, status, histórico, prevenção de duplicação e estorno | Falta ligação a negociação, condição e comprovante específicos | Implementado parcialmente |
| Caixa | Recebido e saldo da venda | Falta liquidação por parcela e competência de caixa | Implementado parcialmente |
| Comissão retroativa | Taxas, limites, versões futuras e simulador conferidos | Base configurável e trilha de pagamentos em aberto | Implementado e validado para a regra confirmada |
| Metas e painel | Receita mensal e anual, comissão mensal, ticket, gráficos e projeção simples | Dias úteis, meta reversa, cenários e recortes consistentes | Implementado parcialmente |
| Relatórios | Histórico de vendas e CSV, exportação de leads em Excel | Distribuições, PDF e análise comercial aprofundada | Implementado parcialmente |
| Assistente local | Consultas simples, valores e sugestões | Falhas em taxa, quantidade, nome, objeção, pagamento e datas | Implementado com problemas |
| Diagnóstico externo | Esquema, evidência literal e cache testados com respostas simuladas | Precisão, atualização e segurança por afirmação | Dependente de integração externa |
| WhatsApp | Link e registro manual. Receptor de texto testado sinteticamente | Sem coexistência homologada, histórico ou envio oficial | Implementado parcialmente |
| Conta remota | Código de login, validação do token e filtro por proprietário | Sem homologação em duas contas | Dependente de integração externa |
| Equipes e assinatura | Campo de nome de organização | Vínculos, permissões, planos, cotas e cobrança | Não implementado |

## 6. Problemas críticos e reprodução

Todos os valores desta seção são de exemplos de teste. A prioridade considera a consequência no uso comercial.

| Prioridade | Achado reproduzido | Impacto e evidência |
| --- | --- | --- |
| P0 · A1 | Lead marcado Sem interesse com “Por favor, não me contate mais.” continua em oportunidades, aceita retorno e recebe sugestão de abordagem. | Risco de contato indevido. Não houve envio. [priorities](../shared/model.ts#L211), [tarefas](../server/actions.ts#L159) e [rascunhos](../server/intelligence.ts#L180). |
| P0 · A2 | Com R$ 19.440, “Quanto falta para a próxima faixa?” retorna R$ 560. “Quanto preciso vender para atingir 10% de comissão?” simula venda de R$ 10 e comissão de R$ 1.361,50. | A interpretação usa o primeiro número como preço. O motor financeiro acertou nos dois cálculos para os parâmetros que recebeu. [answer](../server/intelligence.ts#L137). |
| P0 · A2 | Do zero, “Simular 5 cursos de 810 reais” considera R$ 5. A frase completa com cinco por extenso cai na ajuda. Selecionar diretamente a ferramenta simulada pode considerar só R$ 810. | Esperado R$ 4.050 de receita e R$ 202,50 de comissão. [lookup](../server/intelligence.ts#L262) retorna ao interpretador textual. |
| P0 · A3 | Pedir mensagem para cliente inexistente sugere outros contatos. Com retornos em 20 e 21 de janeiro de 2027, “depois do dia 20” seleciona o próprio dia 20. “Caro” traz pessoas sem essa objeção e “aguardando pagamento” pode cair na ajuda. | Destinatário errado, retorno fora da data ou negociação ignorada. [Filtros e seleção](../server/intelligence.ts#L180). |
| P0 · C1 | Registrar uma venda confirmada e uma adicional pendente para o mesmo lead. A ficha permanece concluída e some das prioridades. | Dívida ainda aparece no financeiro. [Escolha de etapa](../server/actions.ts#L135) dá precedência à venda ganha. |
| P0 para caixa · F1, F2 | Confirmada com recebido em branco presume quitação, inclusive parcelada. Alterar comissão recebida de R$ 33 para R$ 40 substitui o total sem evento específico. | Risco de interpretar venda como liquidação. [Cálculo](../shared/finance.ts#L68) e [pagamentos](../server/actions.ts#L219). Política a confirmar. |
| P0 antes de uso real · S1–S3 | O modo local usa uma identidade fixa. O remoto usa um espaço por conta. Anexos e cópias incluem dados em claro na aplicação. | Uma máquina compartilhada exige proteção adicional. O nome de organização não isola equipes. [Persistência](../server/store.ts#L24). |
| P1 · I1, F4 | Linhas inválidas aparecem selecionadas na prévia. Na tela financeira, os totais usam período e a exportação usa também busca e status. A meta do painel usa mês atual. | Usuário pode comparar recortes diferentes. [Prévia](../src/Importer.tsx), [filtros](../src/Commercial.tsx#L342) e [meta](../src/Dashboard.tsx#L161). |

## 7. Qualidade técnica

A separação entre apresentação, regras compartilhadas, API e armazenamento permite mudanças graduais. Zod, TypeScript estrito, validação no servidor e conflitos de versão são pontos fortes. Há dívida na concentração de telas em arquivos extensos, importações mútuas, filtros repetidos e dupla interpretação de perguntas. A [arquitetura](ARCHITECTURE.md) detalha os componentes, bibliotecas e alternativas. O [modelo de dados](DATABASE.md) propõe migração gradual com reconciliação.

**Medição local.** Em um ensaio isolado de 2.000 leads fictícios, a prévia levou 43 ms e a importação via API em memória 120 ms. Uma segunda tentativa do mesmo lote foi rejeitada. O desfazer retirou 1.999 e preservou a ficha editada. Essa edição de um único nome retornou 1.109.861 bytes porque a API devolve o espaço inteiro. Há um teto de 25 MiB por espaço incluindo documentos. O ensaio não mede rede, disco ou renderização. O maior risco de escala é a transferência integral e a disputa por uma única versão.

**Build observado.** Vite processou 2.968 módulos. Pacotes principais em kB antes e após gzip, respectivamente, foram aplicação 111,24 e 36,69, bibliotecas principais 319,47 e 100,96, gráficos 422,73 e 119,39 e validação 145,87 e 43,36. Avaliar carregamento sob demanda com medição de navegação antes de trocar bibliotecas.

## 8. Qualidade da interface

Painel legível no desktop e a 390 px, navegação coerente, temas e atalhos úteis. A revisão adicional em 1366 × 768 mostrou rolagem interna na prévia e no quadro. O funil oferece seletor além de arraste. Priorizar prévia com totais corretos, contexto visível nos filtros, bloqueio explícito de contato e lista diária. O [guia visual](DESIGN_SYSTEM.md) contém critérios para teclado, toque, carregamento, telas vazias e erros.

## 9. Qualidade financeira

A [tabela de regras](BUSINESS_RULES.md) inclui todos os exemplos exigidos e as fronteiras de R$ 10.000,01 e R$ 20.000,00. Com R$ 19.440 a comissão é R$ 1.360,80. Mais R$ 810 elevam a comissão a R$ 2.025 e o ganho a R$ 664,20. Preservar esse cálculo. Falta decidir como apurar vendas parceladas, liquidações, estornos posteriores e períodos fechados. A projeção atual é extrapolação por dias corridos e pode induzir confiança excessiva com poucos dados.

## 10. Segurança e privacidade

Há defesa de origem local, validação, conflito de escrita e assinatura de eventos. O acesso local permanece sem senha e o adaptador remoto usa chave privilegiada no servidor. Validar autorização por registro, backup protegido, recuperação, retenção e exclusão. Bloquear saídas não permitidas para IA e separar fontes institucionais de conversas. O [plano de segurança](SECURITY.md) propõe responsabilidades e verificações. Não incluir vigilância de trabalhadores.

## 11. Viabilidade das integrações

- **Supabase.** Aproveitar o adaptador por usuário para homologação. A equipe depende de vínculos, RLS e testes reais de isolamento e recuperação.
- **OpenAI.** Há código para interpretação, imagens e diagnóstico. O resultado comercial depende de autorização, modelo, qualidade medida e teto de gasto. Ver [estratégia](AI_STRATEGY.md).
- **WhatsApp.** A [Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users#linked-devices) exclui o cliente Windows nativo dos dispositivos compatíveis com coexistência. A adesão desvincula dispositivos. Testar o Web com um número separado. Não prometer sincronização completa. Ver [plano específico](WHATSAPP_INTEGRATION.md).
- **Painel de origem.** Exportação autorizada é a opção de menor dependência. Confirmar se existe arquivo, imagem ou API. Não há evidência de conector disponível nesse fornecedor.

## 12–13. Recomendação e menor MVP útil

Começar com importação revisada de um lote, ficha única, autorização de contato, retorno manual, abertura do WhatsApp, venda vinculada, saldo e comissão retroativa. O consultor deve conseguir completar o fluxo uma vez sem redigitar o cliente e reabrir a aplicação com o mesmo histórico. Validar com uma lista de teste, uma recusa e uma venda que muda a faixa. A IA permanece opcional. Antes de um piloto real, concluir as salvaguardas e aprovar a política de recebimento.

## 14–15. Sequência e prioridades

O [roadmap completo](../ROADMAP.md) define objetivo, arquivos, complexidade, dependências, riscos, testes e condição de conclusão. O [backlog](../BACKLOG.md) detalha os itens. A ordem é 0.1 base local → 0.1.1 confiança → 0.2 negociação e importação → 0.3 financeiro → 0.4 capturas → 0.5 agenda e oportunidades → 0.6 IA avaliável → 0.7 WhatsApp → 0.8 análises → 0.9 estabilização → 1.0 oferta comercial. Antecipar isolamento antes de qualquer equipe e controle de custo antes de consumo pago.

## 16. Hipóteses de esforço por módulo

Faixas para dimensionar discussão, em dias de trabalho de uma pessoa experiente com o projeto, incluindo implementação e testes do escopo incremental. Assumem reaproveitamento do código, decisões comerciais disponíveis e uma rodada de revisão. Não há histórico de produtividade para calibrá-las. Excluem esperas por credenciais, contratos, validação jurídica e aprovações. Não somar como data de entrega. Reestimar após 0.1.1 e as provas externas.

| Módulo e tarefas | Dias-pessoa estimados | Principal incerteza |
| --- | ---: | --- |
| Restrições, assistente e regressões A1–A4 | 4–8 | Ambiguidade, compatibilidade de dados e cobertura de atalhos |
| Proteção individual e arquivos S1–S2 | 4–9 | Regras de acesso e armazenamento privado |
| Dados locais e negócios D1, C1–C3 | 9–18 | Migração, mescla e múltiplas negociações |
| Importação de arquivos I1 | 2–5 | Experiência de revisão e volume |
| Parcelas, caixa e comissões F1–F2 | 7–14 | Regras de ajustes e competência |
| Metas e painel F3–F4 | 4–8 | Calendário, ofertas e recortes |
| Capturas e avaliação da origem I2–I3 | 4–10 | Diversidade de layouts. Exclui conector ainda desconhecido |
| Funil, agenda, oportunidades O1–O3 | 7–14 | Origem temporal e notificações |
| Conhecimento, IA e custo AI1–AI4 | 12–25 | Corpus de avaliação, modelos e segurança |
| Relacional, contas e equipes D2, S3 | 12–25 | Migração, autorização e testes de isolamento |
| WhatsApp W1–W3 | 10–24 | Eventos disponíveis, mídia e habilitação |
| Relatórios e previsão R1–R2 | 6–14 | Histórico suficiente e formatos |
| Estabilização e piloto QA1–QA2 | 6–15 | Dispositivos, recuperação e achados do piloto |
| Oferta, assinatura e suporte B1–B2 | 8–18 | Provedor, planos e operação |

## 17–19. Dependências, decisões e próxima etapa

A execução individual depende de Node, navegador e armazenamento local. Os [custos verificados e cenários hipotéticos](COSTS.md) separam infraestrutura, IA e mensagens. Para planejar o piloto, confirmar a saída do painel, a política de contato, a base de comissão parcelada, o calendário, quem pode acessar dados e o dispositivo usado no computador. Para as etapas externas, confirmar autorização, orçamento, elegibilidade e volume. Nenhuma dessas definições exige ativar serviços nesta revisão.

**Primeira meta concreta.** Aprovar 0.1.1. Começar pelas regressões A4, aplicar A1–A3 e verificar simultaneamente a recusa, a seleção de destinatário correto, a diferença de R$ 560 e a simulação de cinco vendas. Concluir somente com testes do caminho local, rota simulada, API e interface. Esta entrega não inclui mudança da taxa de comissão.

## Análise crítica · 20 decisões de produto

| Questão | Recomendação e justificativa |
| --- | --- |
| 1. O que resolve a dor inicial? | Importar, evitar duplicatas, achar o próximo retorno, abrir a conversa, fechar uma vez e calcular comissão. Ataca diretamente cópia, esquecimento e conta manual. |
| 2. O que está complexo cedo demais? | Busca vetorial, múltiplos provedores, previsão avançada, automação de mensagens e cobrança antes de validar a rotina. São caros de manter e difíceis de avaliar sem uso. |
| 3. O que simplificar? | Uma fila diária com próximos passos e filtros. Reutilizar a mesma prévia para arquivos e imagens e o mesmo formulário de venda em todos os acessos. |
| 4. Qual a primeira entrega? | Recusa e assistente confiáveis em 0.1.1. Erro financeiro ou abordagem indevida comprometem a confiança desde o primeiro uso. |
| 5. O que falta de importante? | Negociação por oportunidade, restrição de contato persistente, catálogo vigente, liquidação por parcela, pesquisa por condições e acesso recuperável. |
| 6. Como reduzir custo de IA? | Regras primeiro, contexto mínimo, cache por versão, modelo dimensionado por tarefa e cota por organização. Medir custo por análise útil. |
| 7. O que dispensa IA? | Telefone, correspondência exata, duplicata, planilha, calendário, lembrete, elegibilidade, metas, comissão, soma, filtros e modelos básicos. |
| 8. Como acelerar? | Paginar no servidor, separar anexos, retornar somente registros alterados, agrupar séries uma vez e medir a jornada completa. |
| 9. Como reduzir cliques? | Reutilizar cliente e oferta, salvar mapeamento de colunas após revisão, agendar na ficha e fechar pelo funil sem recadastrar. Manter confirmação de alto impacto. |
| 10. Como melhorar o uso diário? | Mostrar hoje, atrasados, pagamentos e próxima faixa com acesso ao registro e motivo da prioridade. Remover tarefas resolvidas da fila ativa. |
| 11. Como reduzir dependências? | Manter modelo de dados e validações próprios, adaptadores por fornecedor, exportação portátil, entrada manual e alternativa por arquivo. |
| 12. Como vender futuramente? | Validar uso recorrente e disposição a pagar no nicho educacional. Provar onboarding, isolamento, suporte, encerramento, custo e margem antes de assinar contratos. |
| 13. Maiores riscos técnicos? | Estado integral, autorização indevida, perda de contexto em migração, interpretação sem evidência, inconsistência entre cobrança e comissão e eventos repetidos. |
| 14. Maiores riscos comerciais? | Fonte sem exportação, Windows indispensável, autorização corporativa ausente, comissão divergente, manutenção cara e dificuldade de substituir ferramentas existentes. Validar cada premissa com piloto. |
| 15. Diferenciais possíveis? | Transferência revisada do painel, retorno contextual com fonte e ganho real da próxima venda nas faixas retroativas. São hipóteses a validar com usuários. |
| 16. Menor MVP valioso? | Um consultor importa, organiza, retorna manualmente, vende e confere a comissão no mesmo ambiente com preservação do histórico. |
| 17. Como avaliar a IA? | Exemplos rotulados independentemente, comparação com heurísticas, precisão e cobertura por classe, abstenções, auditoria das fontes e nenhum erro crítico nos casos de segurança. |
| 18. Como evitar custo por mensagem? | Registrar eventos sem chamar IA, deduplicar, agrupar por conversa e recalcular apenas a pedido ou após mudança relevante. |
| 19. Como trabalhar durante falhas? | Sem IA ou Meta manter o fluxo manual. Se o banco remoto cair, avisar e revalidar antes de salvar. Não alternar silenciosamente para uma segunda base. |
| 20. O que decidir agora? | Aprovar o escopo 0.1.1. Antes do piloto decidir formato de origem, acesso individual ou equipe e tratamento de recusas, parcelas, estornos e pagamentos. Adiar contratação até demonstrar benefício. |
