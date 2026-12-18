# Testes e critérios de qualidade

## Verificação após a atualização do vendedor

42 testes em sete arquivos e sete cenários Chrome aprovados. [seller.test.ts](../tests/seller.test.ts) cobre validade e revogação de links, atualização de preço, recusa, matrícula, vendas, alíquota e quantidade. [education.spec.ts](../tests/education.spec.ts) exerce OCR local com uma imagem sintética, geração e download do PNG, submissão em viewport móvel, rejeição do segundo envio, matrícula e registro da venda. A cobertura de navegação passou para 17 rotas do CRM. Não foram testados aparelhos externos nem sistemas acadêmicos reais. Os casos de falha abaixo registram a auditoria anterior.

## Verificação executada em 16–17/12/2026

Windows, PowerShell, Node 26.14, npm 11.21.3. No diretório do projeto, com dependências instaladas e Chrome disponível, executar na ordem abaixo. O build deve preceder Playwright.

| Comando | Resultado observado |
| --- | --- |
| `npm.cmd run lint` | ESLint sem falhas |
| `.\node_modules\.bin\tsc.cmd --noEmit` | Tipagem aprovada |
| `npm.cmd test` | 35 testes aprovados em seis arquivos |
| `npm.cmd run build` | TypeScript do cliente, Vite 8.4.4 e TypeScript do servidor aprovados |
| `npm.cmd run test:e2e` | 6 cenários aprovados no Chrome em 26,4 s. Aviso de cor do terminal sem falha |
| `npm.cmd audit --fetch-retries=0` | Nenhuma vulnerabilidade conhecida reportada nessa consulta. Escopo limitado às dependências auditadas |

O ambiente Playwright usa API com SQLite em memória na porta 4323 e Vite na 4324. Os testes externos usam simulações. Capturas em test-results/ são transitórias. Não confundir com dados persistidos de uma instalação. As [capturas anteriores](painel.png) e [móveis](celular.png) ficam em docs/.

| Evidência permanente | Cobertura observada |
| --- | --- |
| [finance.test.ts](../tests/finance.test.ts) | Faixas e limites em centavos, salto, divisão por intervalos, valores recebidos, datas e períodos |
| [business.test.ts](../tests/business.test.ts) | Telefones, duplicatas, prévia, reversão seletiva, venda, etapas, regra futura, webhook, conflito e atomicidade |
| [backup.test.ts](../tests/backup.test.ts) | Arquivo temporário SQLite, reabertura, cópia e leitura consistente |
| [ai.test.ts](../tests/ai.test.ts) | SDK simulado, consultas permitidas, imagem, evidência e cache |
| [integrations.test.ts](../tests/integrations.test.ts) | Identidade remota simulada, assinatura de evento e repetição |
| [ui.test.tsx](../tests/ui.test.tsx) | Busca global e fechamento por teclado |
| [crm.spec.ts](../tests/crm.spec.ts) | Proxy Vite, cadastro e finanças, importação e reversão, funil e mensagens, conflito entre sessões e 15 rotas em tela pequena |

### Ensaios adicionais sem alteração da suíte

- No Chrome local com dados fictícios, revisar painel, leads, ficha, funil, oportunidades, agenda, importação, financeiro, comissões, integrações e assistente. Capturas de auditoria em test-results/auditoria*.png podem ser substituídas pela próxima execução. Na prévia, testar uma linha válida, uma inválida e uma duplicada. Conferir contagem e rolagem. Navegação visual não valida envio externo.
- No build, instanciar `empty()`, aplicar comandos e consultar `answer`, `lookup`, `priorities`, `simulate` e `totals` sem serviço remoto. Casos e resultados abaixo. Conferência avulsa de R$ 25.000,00 resultou em R$ 2.500,00.
- Para volume, usar `local(":memory:")` e `appFor` com Fastify inject. Gerar 2.000 linhas sintéticas de nome, telefone único e curso. Executar `mapping`, `fromMatrix` e `checkRows`. Prévia válida em 43 ms. Enviar importação versão 0, resposta 200 em 120 ms e 1.109.764 bytes. Repetir em versão 1, resposta 400. Editar um nome em versão 1, resposta 200 com 1.109.861 bytes. Desfazer em versão 2 preservou o editado e retirou 1.999. Telefone inválido e follow-up sem lead receberam 400.
- Medição única em memória. Não mede arquivo grande no navegador, latência de rede, disco, anexos ou concorrência. Repetir antes de estabelecer metas de desempenho.

## Regressões a escrever na primeira entrega aprovada

| Caso | Preparação e ação | Observado em 0.1.0 | Critério de aprovação |
| --- | --- | --- | --- |
| A1 | Marcar Sem interesse e registrar “Por favor, não me contate mais.” | Continua na fila, admite retorno e gera abordagem | Sem prospecção em painel, ficha, fila, agenda, assistente e API. Persistir após recarregar, editar e reimportar. Não perder histórico. |
| A1 | Criar lembrete interno | Oportunidade pode aparecer como “Retorno solicitado” | Distinguir motivo interno de solicitação com evidência. |
| A2 | Confirmar R$ 19.440 e perguntar “Quanto preciso vender para atingir 10% de comissão?” | Simula mais R$ 10 e ganho de R$ 0,70 | Mostrar R$ 560 restantes e alvo de R$ 20.000. Preservar consulta simples e simulação de R$ 810. |
| A2 | Mês zerado, “Simular 5 cursos de 810 reais” e variante “cinco cursos” | R$ 5 simulados na primeira. Pergunta completa por extenso cai na ajuda. Rota simulada pode usar só uma unidade | R$ 4.050 de venda e R$ 202,50 de comissão nas duas formas. Confirmar que nada foi gravado. |
| A3 | Retornos em 20 e 21/01/2027, perguntar “depois do dia 20” | Igualdade no dia 20 | Se faltar período pedir referência. Com janeiro de 2027 definido e origem confirmada retornar dia 21. Testar virada do mês. |
| A3 | Aguardando pagamento, objeção “muito caro” e controle sem objeção | Ajuda genérica ou contatos sem relação | Retornar só os elegíveis, exibir filtro e distinguir sem resultado. |
| A3 | Solicitar mensagem para cliente inexistente e repetir com homônimos | Sem correspondência, usa outros contatos | Nenhum rascunho até identificar de forma única e autorizada. |
| C1 | Confirmar uma venda e abrir outra pendente para a mesma pessoa | Pendência financeira existe, ficha ganha sai da fila | Manter a segunda negociação visível, primeira intacta e saldo certo. |
| F2 | Informar comissão recebida de R$ 33 e depois R$ 40 | Só o último total permanece sem evento específico | Manter histórico e explicar ajuste de R$ 7, sem somar indevidamente os dois totais. |

A1–A3 são o escopo de 0.1.1. C1 e F2 são casos das versões seguintes. Incluir também a variação singular “1 venda confirmada” no texto de resposta.

## Estratégia de liberação

1. Automatizar primeiro a falha reproduzida. Usar relógio fixo nos casos de data e testar a mesma intenção no caminho local e no plano externo simulado. Combinar teste puro, teste de API e fluxo Chrome com recarga e verificação de persistência.
2. Financeiro com tabela obrigatória completa de [regras](BUSINESS_RULES.md), centavo anterior, exato e posterior a cada limite, primeira e última data do mês, ano bissexto, desconto, rateio, parcelado, estorno e política com vigência futura. Verificar soma de intervalos e igualdade entre telas e exportação.
3. Importação com CSV UTF-8 e Windows-1252, XLSX, cabeçalhos fora da primeira linha, arquivo inválido, limite, fórmulas, linha corrigida, interrupção, revisão por imagem e reexecução. Verificar arquivos sem conteúdo ativo e preservação de vínculos.
4. Interface com navegadores suportados, teclado, foco, toque, zoom, contraste, gráficos, arraste e seletor. Conferir filtros e permissões com estados vazio, ocupado e erro. Registrar problemas por passo reproduzível.
5. Segurança em ambiente autorizado com duas empresas e perfis distintos, recuperação, sessão expirada, arquivos privados, acesso direto, idempotência, instruções hostis e webhook inválido. Restauração em destino novo com conciliação.
6. Volume com lotes repetidos, anexos, respondentes simultâneos, tamanho de payload, consumo de memória, percentis de leitura e gravação e conflitos. Registrar hardware, número de execuções e limites aprovados no piloto.
7. Homologar IA e Meta em trilhas separadas seguindo [IA](AI_STRATEGY.md) e [WhatsApp](WHATSAPP_INTEGRATION.md). Simulações não encerram dependência externa.
8. Concluir cada entrega com todos os testes aplicáveis aprovados, evidência da mudança, revisão visual e documentação atualizada. Não liberar com perda de dados, cálculo discrepante, vazamento, contato proibido ou falha crítica conhecida do escopo.
