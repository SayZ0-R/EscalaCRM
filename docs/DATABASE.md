# Dados, relacionamentos e migração

## Extensão local do vendedor

Foram incluídas coleções opcionais no espaço individual. A leitura de arquivos anteriores continua possível sem conversão. O catálogo guarda nome e preço de referência opcional. Propostas guardam lead, curso, data, preço, desconto, unidade e parcelas. Reservas guardam vínculo com lead, curso, resumo SHA-256 do código aleatório, vencimento, cancelamento, resposta, data de recebimento e de matrícula. A imagem da proposta é gerada sob demanda. O OCR do catálogo é local e a captura não entra no SQLite. A resposta do aluno fica separada dos dados do lead para revisão.

Na migração para equipe, adicionar relações de proposta, convite, resposta, matrícula, autor e distribuição conforme [fluxo comercial](VENDEDOR.md). Qualquer modelo de liquidação de parcelas descrito abaixo fica fora do CRM do vendedor.

## Estado verificado

A consulta de esquema do SQLite local em modo somente leitura confirmou uma tabela `workspace(id TEXT PRIMARY KEY, version INTEGER NOT NULL, body TEXT NOT NULL)`. O adaptador usa WAL e o identificador local. No modo remoto o [SQL existente](supabase.sql) define `escala_workspaces` com proprietário, versão e corpo JSONB. A verificação remota foi simulada. Veja [store.ts](../server/store.ts) e [Workspace](../shared/model.ts).

- O corpo guarda perfil, leads, etapas, vendas, tarefas, metas, regras, pagamentos de comissão, lotes, eventos, mensagens, análises, uso de tokens e documentos. Referências por ID são verificadas na aplicação. O perfil de organização é texto livre.
- Um lead tem uma etapa e várias vendas, tarefas, mensagens, documentos e eventos. Uma tarefa avulsa pode não ter lead. O lote guarda IDs e contagens. A última análise é indexada pelo lead. Pagamentos de comissão são um mapa de mês para valor.
- A versão inteira é comparada na escrita. Uma edição independente conflita com qualquer outra no espaço. O limite serializado de 25 MiB inclui arquivos em base64. O corpo de requisição é limitado a 6.500.000 bytes em server/api.ts. Há limites menores nos formulários. Não usar o teto teórico para dimensionar capacidade.
- Não há migração automática local → remoto, separação relacional por empresa, parcelamento com baixas independentes, vínculo estrutural com catálogo ou arquivo privado externo.

## Modelo alvo, sem DDL aplicado

Usar identificador estável, datas de criação e alteração, versão e `org_id` nas entidades da organização. Chaves estrangeiras compostas por organização e ID impedem relacionamentos cruzados. Datas de competência são civis no fuso comercial. Instantes de eventos ficam em UTC com origem, precisão e fuso. Valores monetários são inteiros em centavos com limites verificados. Taxas em pontos-base.

| Entidades propostas | Relação e restrição principal |
| --- | --- |
| organizations, memberships, users | Usuário N:N organizações por vínculo único, perfil, estado e revogação. Identidade autenticada separada do nome comercial. |
| leads, contact_points, contact_restrictions | Lead 1:N meios normalizados. Um telefone canônico por organização, inclusive arquivados, com papéis telefone e WhatsApp. Registrar restrição de contato por finalidade e canal com origem e revisão. |
| products, offers, knowledge_versions | Produto 1:N ofertas com preço, condição, vigência e aprovação. Versões de conteúdo institucional com origem e validade. |
| pipelines, stages, deals, deal_events | Funil 1:N etapas ordenadas. Lead 1:N negociações. Cada negociação tem etapa, oferta, proposta, objeção, resultado, motivo e eventos. |
| sales, installments, receipts, adjustments | Vincular venda à negociação e guardar cópia da oferta. Uma confirmação por intenção de fechamento. Venda 1:N parcelas, cada uma com baixas e reversões vinculadas. Conciliar somas e impedir duplicação. |
| commission_policies, tiers, commission_entries, goals | Política única por escopo e início, faixas ordenadas, base e tratamento de reversões. Créditos, pagamentos e ajustes por competência. Meta por indicador, período e produto opcional. |
| tasks, notifications, preferences | Vínculo opcional com cliente, negociação, parcela e mensagem de origem. Guardar autor do pedido, estado, data confirmada e chave única de notificação por evento e destinatário. |
| imports, import_rows, merge_events | Lote 1:N linhas com posição, erro, origem, ID resultante e revisão de criação. Mescla mantém mapa de IDs e conflitos resolvidos. Limitar retenção das linhas brutas. |
| attachments | Referência privada ao objeto, tamanho, tipo validado, integridade e vínculo autorizado a lead, venda ou documento institucional com escopos separados. |
| channels, external_identifiers, threads, messages | Canal mapeia empresa e número autorizado. Guardar ID externo no escopo correto, direção, data original e data de ingestão. Aceitar associação pendente. Deduplicar mensagem por canal e ID. |
| analyses, evidence, feedback, usage_entries | Análise por negociação, versão de modelo, instrução e contexto. Evidência aponta à mensagem ou fonte. Preferir referências a cópias de conversas. Separar consumo de feedback. |
| webhook_events, jobs, outbox, audit_events | Recepção idempotente, processamento e efeitos após confirmação da transação. Trilha de alterações críticas com acesso restrito, sem vigiar rotina individual. |
| plans, subscriptions, entitlements | Plano 1:N assinaturas por organização. Direitos e limites versionados. Referências do provedor de pagamento únicas, sem dados de cartão. |

Priorizar índices por organização e telefone, etapa e estado de negociação, vencimento de tarefa aberta, venda por data e status, parcela em aberto, mensagem por conversa e instante e trabalhos disponíveis. Validar planos de execução com dados sintéticos antes de adicionar índices extras.

## Transição reversível proposta

1. Versionar o formato do corpo e criar casos de teste das versões antigas. Registrar contagens por tipo, saldos, receita e comissão por mês. Fazer cópia consistente e testar restauração em destino isolado.
2. Introduzir leitores compatíveis e migrar numa cópia. Preservar IDs, ordem, vínculos, revisões, preferências de etapa e histórico. Criar negociação para cada operação inequívoca. Separar casos ambíguos para revisão. Não inventar parcelas pagas, datas, autoria ou autorização de contato.
3. Preservar totais legados como saldos de abertura identificados. Diferenciar valor sem data conhecida de recebimento datado. Anexos só saem da origem após validação do objeto, escopo, tamanho e hash.
4. Repetir a migração sem duplicações. Comparar registros, duplicatas, órfãos, saldos, estornos, comissões, históricos, vínculos e desfazer de importação. Simular falha e restauração. Verificar isolamento com duas organizações.
5. Na troca autorizada, suspender escritas durante o corte, conferir a versão final e só então ativar o novo leitor. Se falhar, reabrir a versão anterior antes de aceitar alterações. Após novas escritas, reconciliar o diário antes de qualquer retorno para evitar perda. Reter e expirar cópias segundo política aprovada.

A migração é bloqueada por divergência de centavo, vínculo quebrado, perda de documento, acesso indevido ou impossibilidade de voltar com segurança.
