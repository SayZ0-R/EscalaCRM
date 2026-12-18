# Manutenção do Escala CRM

## Escopo e continuidade

- A auditoria de 17/12/2026 documenta a versão local 0.1.0. Na data da análise, o usuário pediu o planejamento antes da próxima implementação. Confira a autorização mais recente na conversa. Quando o planejamento for aprovado, siga o escopo autorizado sem pedir a mesma aprovação novamente.
- Leia também BACKLOG.md, docs/PROJECT_AUDIT.md e docs/FEATURE_MATRIX.md. O briefing funcional está consolidado em docs/PRODUCT_SPEC.md. Consulte PROGRESS.md para o histórico. Arquivos em português de 16/12 descrevem a implementação original. A documentação de destino indica propostas e critérios ainda não satisfeitos.
- A primeira entrega proposta é 0.1.1, A1–A4. Reproduza os casos de docs/TEST_STRATEGY.md antes de corrigir. Preserve o motor determinístico, a importação reversível e os fluxos manuais. Não confunda o interpretador de linguagem com o cálculo financeiro.
- Não use credenciais ou registros corporativos sem autorização. Não publique, conecte serviço pago ou altere número corporativo com base apenas no roadmap. Valide com dados fictícios, SQLite isolado e provedores simulados. Diferencie configuração, teste local e homologação externa nos relatórios.
- Trate recusa explícita como restrição comercial. Não proponha novo contato, não invente data ou condição e não substitua um destinatário ausente por outro contato. Valide parâmetros, permissão, escopo e versão no servidor. Mantenha confirmação humana para ações de impacto.
- Antes de mudar a persistência, planeje leitura de dados antigos, cópia, ensaio de restauração e verificação de saldos, históricos e vínculos. Não converta bases reais durante testes. Registre mudanças em PROGRESS.md, na matriz e no backlog com evidência e limitações.
- Inclua verificação explícita de tipos por `.\node_modules\.bin\tsc.cmd --noEmit` e auditoria de dependências quando disponível. Nas avaliações visuais, use o ambiente de teste e confira desktop, celular, teclado e modos claro e escuro.

Antes de mudar o projeto, leia ROADMAP.md, PROGRESS.md, README.md e os arquivos de docs/. Inspecione a implementação e preserve o que estiver funcionando. Registre diferenças entre o plano e o comportamento observado.

## Convenções

- Use npm, mantenha package-lock.json e TypeScript estrito. O projeto é ESM. Dentro de server/ e shared/, use a extensão .js nas importações locais para o build NodeNext.
- Escreva a interface e os erros em português brasileiro. Use Inter, ícones Lucide e a paleta de src/style.css. Verifique teclado, tema claro, tema escuro e telas de 390 e 1366 px.
- Use centavos inteiros, pontos-base e as funções de shared/finance.ts. As datas comerciais usam America/Sao_Paulo. Evite regras duplicadas nos componentes.
- Comandos passam pela validação Zod e por server/actions.ts. A API determina a conta. Preserve o controle de versão, a reversão segura de lotes e o histórico financeiro.
- Dados de clientes e respostas de IA devem ser tratados como entradas externas. Nunca use um resultado do modelo para executar SQL ou enviar mensagens automaticamente.
- Não adicione monitoramento de produtividade individual. Não use dados reais em testes. Mantenha credenciais, banco, backups e relatórios fora do controle de versão.

## Verificar

Rode `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build` e, com Chrome disponível, `npm.cmd run test:e2e`. Os testes de navegador usam o build atual e servidores próprios nas portas 4323 e 4324. Verifique as imagens de test-results/ e atualize a documentação quando mudar o comportamento.
