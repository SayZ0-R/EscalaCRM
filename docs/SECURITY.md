# Segurança, acesso e privacidade

**Conclusão de 17/12/2026.** A versão atual serve para ensaios locais com dados fictícios. Antes de operar com dados corporativos, definir autorização, acesso, proteção de arquivos, restauração e prazo de retenção. Esta análise não certifica conformidade nem substitui avaliação jurídica.

## Superfícies examinadas

| Risco | Proteção atual | Ação e teste de liberação |
| --- | --- | --- |
| Outra pessoa ou processo local acessar fichas | Host local, verificação de origem, cabeçalho X-Escala, restrição de requisição entre sites, API sem cache em server/api.ts. SQLite usa identidade fixa, sem senha | S1. Restringir conta e pasta do sistema, sessão e bloqueio. Exigir autenticação e recuperação para uso compartilhado. Testar sessão expirada e acesso direto à API. |
| Leitura entre contas | Token Bearer validado por getUser e consultas filtradas por owner. SQL com RLS e acesso direto revogado. Teste simulado | S3. Validar login, recuperação, logout, revogação, sessão expirada, IDs trocados, função e organização, em duas contas de homologação. |
| Privilégio de servidor | Chave privilegiada fica em server/store.ts. A configuração cliente fornece apenas URL e chave pública do Supabase | Não depender exclusivamente de RLS nas chamadas com privilégio. Preferir privilégio mínimo e escopo do usuário. Testar políticas SQL e API separadamente. Ver [orientação do Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security). |
| Arquivo malformado ou confidencial | Limite de tamanho e formato declarado. Conteúdo em data URL no mesmo espaço e nas cópias | S2. Validar bytes, extensão, tipo, dimensões, tamanho descompactado e quantidade. Quarentena quando necessário, objeto privado, URL temporária e download autorizado. Testar falso PDF, XLSX excessivo e acesso cruzado. |
| Duplicidade e perda financeira | Zod, validação no servidor, versão global, eventos de venda, bloqueio de duplicatas e desfazer seletivo | C1, F1, F2. Idempotência e transação por operação, restrição de reversão, trilha de pagamento e conciliação. Repetir após timeout e comparar centavos. |
| Falsificação e repetição de webhook | Token de desafio, HMAC do corpo original, número configurado e deduplicação de mensagem em server/webhook.ts | W2. Vincular canal à organização, validar evento, limitar tamanho e frequência, guardar ID antes da fila. Testar reentrega, ordem, falha e canal sem vínculo. |
| Exposição de segredos ou dados em telemetria | Variáveis de ambiente no servidor e erros genéricos. Sem verificação operacional completa | Impedir chaves privadas em VITE_*, frontend, logs, capturas, repositório e backups compartilhados. Separar ambientes, rotacionar, monitorar falhas por código. Conferir pacote final. |
| Instruções em mensagens, planilhas, PDFs e imagens | Prompt trata conteúdo como entrada externa, Zod limita formato, assistente usa lista de consultas | AI2. Validar fonte por campo, bloquear ações não autorizadas no backend, recusar identidade incerta, neutralizar fórmulas exportadas e impedir acesso a outro espaço. Testar instruções embutidas. |
| Custo indevido ou vazamento para IA | Uso opcional e store=false. Entram trechos, observações, objeção, pergunta ou imagem conforme ação | Minimizar e ocultar identificadores, revisar o envio e limitar consumo por organização. Verificar retenção do fornecedor. [Controles de dados da OpenAI](https://developers.openai.com/api/docs/guides/your-data) distinguem armazenamento de respostas de registros para monitoramento de abuso. |
| Perda do equipamento ou do banco | Cópia SQLite e reabertura automatizada. Sem criptografia gerenciada pelo app ou recuperação completa demonstrada | S1, QA1. Criptografar dispositivo e cópia, controlar chaves separadamente, guardar cópia independente e ensaiar recuperação. Definir perda e tempo de recuperação aceitáveis. |

## Permissões sugeridas para validação

Negar acesso por padrão. Identificar usuário e organização no servidor e consultar vínculo ativo em cada ação. O identificador digitado no cliente não dá autorização. Invalidar cache ao trocar de espaço. Exigir nova confirmação para exportação ampla, mescla, estorno, troca de regra, remoção ou envio. A autorização deve ser testada inclusive sem acessar a tela.

| Papel proposto | Escopo inicial | Restrições |
| --- | --- | --- |
| Consultor | Contatos e negociações autorizados, agenda, histórico, proposta e registro de venda | Sem configurar políticas, credenciais, usuários ou reverter bloqueios unilateralmente |
| Financeiro | Vendas, recebimentos, comissões e ajustes autorizados | Conversas e documentação pessoal fora do escopo padrão |
| Administrador da organização | Membros, permissões, catálogo, integrações e plano | Sem acesso a outra organização. Permissões sensíveis explícitas e auditadas |
| Serviço de integração | Processar eventos apenas do canal vinculado | Sem sessão interativa ou acesso geral às fichas |

No uso individual, validar quais poderes ficam reunidos no titular. Exigir autenticação reforçada para operações administrativas antes da oferta pública. Proteger rotas no navegador e API. Usar transporte HTTPS na futura operação remota, limites de abuso e política de origem explícita.

## Ciclo de vida proposto

- Registrar finalidade, origem, responsável, base aplicável e fornecedores de cada tratamento. Minimizar contatos e dados educacionais e não importar documentos desnecessários. Definir tratamento de dados de menores antes de aceitá-los. Submeter a avaliação do responsável conforme a [LGPD, em especial arts. 6º, 14, 15, 16, 18 e 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).
- Aprovar prazos distintos para leads, recusas, conversas, provas financeiras, arquivos, resultados de IA, logs, exportações e backups. Expirar dados temporários de importação. Restringir prova mínima de recusa e definir como impedir recontato após exclusão permitida.
- Prever acesso, correção, portabilidade quando cabível, revogação, exclusão ou anonimização. Arquivar não elimina dados. Revisar obrigações de conservação antes de apagar. Propagar exclusão a anexos, índices, caches e restaurações.
- Para incidentes, suspender o canal afetado, preservar evidência mínima protegida, revogar credenciais, identificar escopo, avaliar notificações cabíveis com o responsável, recuperar e reconciliar. Registrar correção e teste de prevenção.
- Seguir o [procedimento local](OPERACAO.md) para backup. Testar em cópia isolada e verificar integridade, vínculos, comissões, restrições de contato e anexos. Nunca sobrescrever a única cópia válida.

Nenhuma credencial real, publicação, ativação externa ou transferência de cadastro corporativo fez parte desta revisão.
