# Arquitetura atual e evolução recomendada

Complemento de [ARQUITETURA.md](ARQUITETURA.md), que preserva o contrato das rotas. Avaliação em 17/12/2026. Nenhuma migração executada.

## O que está em execução

| Camada | Evidência | Avaliação |
| --- | --- | --- |
| Cliente | src/main.tsx, Shell.tsx e core.tsx | React 19, TypeScript estrito, Vite, Router, TanStack Query, React Hook Form, Radix Dialog, Tailwind 4, CSS próprio, Inter, Lucide e Recharts. Uma consulta central distribui o espaço. Busca e colunas são locais. |
| Telas | src/Dashboard.tsx, Leads.tsx, Commercial.tsx, Activity.tsx e Importer.tsx | Quinze rotas ligadas por Shell. O importador tem carregamento sob demanda. Os componentes de ficha, agenda, venda e painel compartilham dados e diálogos. |
| Domínio | shared/model.ts, finance.ts, dates.ts e imports.ts | Zod, tipos e regras compartilhadas reduzem divergências. Preservar centavos, fuso e funções puras. |
| API | server/main.ts, api.ts e actions.ts | Node.js 24+ com Fastify 5. HTTP e JSON. Consulta de estado e envio de comandos tipados, distinto de um CRUD REST por entidade. Revalidação no servidor, conflito 409. |
| Dados | server/store.ts, backup.ts, docs/supabase.sql | SQLite local ou JSONB por usuário remoto. Troca de modo sem sincronização automática. Escrita condicional por versão global. |
| Integrações | server/intelligence.ts, webhook.ts | Responses com esquema, assistente determinístico, verificação de eventos Meta. Chaves no servidor. Requisições síncronas e dependências opcionais. |
| Qualidade | package.json, package-lock.json, tsconfig*.json, eslint.config.js, vite.config.ts, playwright.config.ts, tests/ | ESM, compilação separada de servidor e navegador, ESLint, Vitest, Testing Library e Playwright. Preservar lockfile e extensões .js nas importações NodeNext. |
| Operação | public/, data/, dist/, test-results/, docs/ | Recursos estáticos, base local, compilação, evidências temporárias e instruções respectivamente. Não distribuir a base ou os resultados junto com o frontend. |

**Fluxo observado.** A tela recebe versão e dados de `GET /api/workspace`. Um formulário envia versão e comando. O servidor identifica o usuário, valida, lê a cópia, confere a versão, aplica regras e salva condicionalmente. A resposta de sucesso contém todo o espaço. Se a versão mudou, recarregar e revisar. Uma falha de validação impede a mudança. A chamada externa de IA pode consumir tokens antes de um conflito na gravação.

## Decisões propostas e motivo

1. **Manter o monólito modular.** Os principais riscos estão nas fronteiras de negócio e no armazenamento. Trocar React, Fastify ou SQLite agora aumentaria o trabalho de regressão sem corrigir os erros de interpretação. Manter as rotas enquanto houver clientes dependentes.
2. **Fazer correções pequenas primeiro.** Separar interpretação de pergunta, validação dos parâmetros e execução da consulta. Hoje `lookup` recompõe texto para `answer`, que o interpreta novamente. Introduzir uma política de contato comum a todos os atalhos e comandos.
3. **Reduzir acoplamento conforme cada área mudar.** Há referências mútuas entre Leads e Activity e entre Dashboard e Commercial. Extrair apenas componentes usados em comum, filtros e seletores para módulos sem dependência de página. Leads.tsx passa de mil linhas e style.css de duas mil. Separar ficha, tabela e quadro incrementalmente. Unificar totais e filtros de relatórios. Manter o design atual. Shadcn/UI não é dependência atual. Considerar componentes isolados somente se faltarem comportamentos acessíveis e a manutenção compensar.
4. **Medir antes de otimizar.** Com 2.000 leads uma edição devolveu cerca de 1,11 MB sem anexos. A paginação visual não reduz essa resposta. Agrupar vendas uma vez por período, indexar tarefas por lead e evitar varrer todos os contatos por coluna. Medir tamanho, latência e uso de memória antes e depois. Não confundir tempo de API em memória com experiência de rede.
5. **Migrar por domínio.** Adicionar identidade de negociação e pagamento, extrair anexos e evoluir o armazenamento segundo [DATABASE.md](DATABASE.md). Para equipe, PostgreSQL com escopo de organização e RLS testada. Preservar modo individual. Dividir leituras paginadas, detalhes, totais e anexos. Usar chaves de consulta por organização e filtro, invalidar só o necessário e limpar cache ao trocar de conta.
6. **Comandos críticos transacionais.** Para venda, gravar negociação, histórico e parcelas na mesma transação. Exigir chave idempotente e versão do registro. Responder com alterações mínimas. Oferecer leitura REST por recurso, filtros e cursor, mantendo comandos para operações compostas. Evitar duas implementações das mesmas contas.
7. **Processamento assíncrono só onde necessário.** Uma tabela de trabalhos e um processo consumidor bastam inicialmente para imagens, sincronização e relatórios longos. Registrar organização, chave de deduplicação, estado, tentativas, próxima execução e erro sanitizado. Confirmar ingresso durável antes de responder ao webhook. Retentar com espera crescente e limite, isolar falhas permanentes e permitir reprocessamento autorizado.
8. **Preparar operação comercial.** Medir erros por rota, latência, volume de fila, tamanho de resposta, conflitos, custo e disponibilidade externos sem conteúdo pessoal ou métricas de funcionários. Distinguir ausente, configurado, validado, degradado e data do último teste. Aplicar cotas e permissões no servidor. Avaliar infraestrutura adicional só com evidências de gargalo.

## Degradação prevista

| Falha | Experiência segura |
| --- | --- |
| IA lenta, indisponível ou cota esgotada | Manter planilha e cadastro, texto manual, fila por regras e simulador. Alertar sobre análise desatualizada. Retomar com confirmação de custo. |
| Meta ou CRM de origem fora do ar | Usar link, registro manual e importação autorizada. Informar lacunas e último evento. Conciliar IDs quando voltar. |
| Banco remoto indisponível | Informar o erro, reautenticar se necessário e revalidar antes de repetir. Não gravar silenciosamente em SQLite nem alternar contas. |
| Conflito 409 | Mostrar o que mudou e preservar os dados digitados para revisão como melhoria. Nunca sobrescrever venda, permissão ou pagamento sem conferir versão. |
| Cobrança indisponível | Conciliar eventos idempotentes e aplicar política de carência aprovada. Manter acesso às opções de exportação conforme contrato. |

Ver [segurança](SECURITY.md), [testes](TEST_STRATEGY.md) e [custos](COSTS.md).
