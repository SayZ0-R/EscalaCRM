# Regras comerciais e financeiras

Referência da auditoria de 17/12/2026. [Regras da versão local](REGRAS.md) e [código financeiro](../shared/finance.ts). A política de percentuais abaixo foi confirmada no planejamento. A forma de reconhecer recebimentos e reversões ainda precisa de validação comercial.

## Comissão confirmada

Apurar por mês comercial em America/Sao_Paulo. Aplicar uma única taxa sobre toda a base mensal elegível. Uma venda que muda a faixa recalcula inclusive as vendas anteriores do mês. Usar centavos inteiros e pontos-base. Na implementação, `ratio` usa BigInt com arredondamento de meio centavo para cima nos valores positivos.

| Total elegível em reais | Taxa | Comissão em reais | Verificação |
| ---: | ---: | ---: | --- |
| 0,00 | 5% | 0,00 | suíte |
| 5.000,00 | 5% | 250,00 | suíte |
| 10.000,00 | 5% | 500,00 | suíte |
| 10.000,01 | 7% | 700,00 | suíte |
| 12.000,00 | 7% | 840,00 | suíte |
| 15.000,00 | 7% | 1.050,00 | suíte |
| 19.440,00 | 7% | 1.360,80 | suíte |
| 19.999,99 | 7% | 1.400,00 | suíte |
| 20.000,00 | 10% | 2.000,00 | suíte |
| 20.250,00 | 10% | 2.025,00 | suíte |
| 25.000,00 | 10% | 2.500,00 | conferência avulsa desta auditoria |
| 30.000,00 | 10% | 3.000,00 | suíte |

Os limites inferiores em centavos são 0, 1.000.001 e 2.000.000. Para o ano, somar as apurações mensais. Num intervalo parcial, usar a taxa do mês inteiro e subtrair as comissões arredondadas dos acumulados até o fim e até a véspera do início. Repartir por mês antes de somar. Isso conserva centavos, inclusive ao dividir períodos.

**Exemplo do simulador.** Faturamento de R$ 19.440,00 dá R$ 1.360,80. Faltam R$ 560,00 para 10%. Com R$ 810,00 a mais, o total passa a R$ 20.250,00, a comissão a R$ 2.025,00 e o ganho a R$ 664,20. A simulação não grava venda. O salto se explica pela mudança de taxa de toda a base. Exibir essa composição antes da confirmação é uma melhoria proposta.

## Atualização do fluxo do vendedor

A instituição recebe os pagamentos. O vendedor não realiza baixa, cobrança ou conciliação. A confirmação da venda pelo valor final continua determinando a comissão mensal. Cartão, forma e parcelas expressam condições comerciais. Só a comissão do próprio vendedor tem controle de recebimento. Cadastro reserva e matrícula não geram venda. Consulte [a implementação atual](VENDEDOR.md).

## Reconhecimento observado em 0.1.0 antes dessa atualização

| Situação | Faturamento e comissão | Recebimentos e histórico |
| --- | --- | --- |
| Confirmada | Valor final integral no mês da venda, mesmo parcelada | Recebido pode ser menor. Em branco assume o total. Saldo aberto continua a receber. |
| Pendente | Fora da base | Recebimento zero. Saldo integral. |
| Parcialmente paga | Fora da base | Recebido maior que zero e inferior ao total. Saldo pela diferença. |
| Cancelada ou estornada | Sai da base e recalcula o mês da venda | Fica no histórico e sai dos saldos ativos. Ainda não há lançamento de devolução por data. |
| Ajuste de preço, desconto, status ou data | Recalcula meses envolvidos | Eventos de venda guardam antes e depois. |
| Comissão recebida pelo consultor | Independe do recebido do cliente | Um total manual substituível por mês. Um saldo negativo após estorno indica compensação. Sem extrato de alterações desse total. |

- Preço positivo menos desconto em centavos ou percentual. Parcelas de 1 a 120. O resto em centavos vai para a primeira. Ticket médio usa o valor final confirmado dividido pela quantidade confirmada.
- R$ 810,00 à vista e 12 × R$ 75,00, total de R$ 900,00, são ofertas distintas do mesmo curso. Hoje o preço é digitado na venda. Proposta de catálogo deve guardar condição, vigência e cópia do preço efetivamente vendido.
- A regra vigente é a última versão com início até o mês. A configuração atual aceita faixas com bases crescentes desde zero e vigência futura. O percentual pode variar entre 0 e 100%. O versionamento cobre as taxas. A base de reconhecimento é fixa.
- Metas existentes cobrem receita mensal, anual e comissão mensal. A meta anual se propaga entre registros de um ano. A estimativa mensal atual usa dias corridos transcorridos. Identificar premissas antes de tratá-la como previsão.

### Política proposta para validação em 0.3

Definir por vigência se a base será contratação confirmada, valor liquidado ou parcela liquidada. Especificar tratamento de desconto, taxa, cancelamento, estorno parcial, caixa devolvido, competência fechada e compensação posterior. Decidir se a mudança corrige o mês original ou gera lançamento no mês de ajuste. Preservar o padrão atual até essa decisão. Registrar política, versão, responsável autorizado, motivo, data e contrapartida. Lançamentos repetidos com o mesmo identificador devem produzir um único efeito.

Exigir confirmação explícita do recebido ao fechar parcelado. Mostrar separadamente contratado, elegível, recebido do cliente, saldo do cliente, comissão apurada, comissão paga e eventual compensação. Proibir baixa acima do saldo sem política específica. Validar com venda em dezembro, parcelas em janeiro e fevereiro e estorno em março.

### Planejamento reverso proposto

1. Distinguir taxa alvo, comissão desejada, quantia de venda e número de unidades. Se faltar referência, pedir valor, período ou oferta. Não alterar os dados na consulta.
2. Para a taxa alvo, consultar a regra do mês e a primeira faixa aplicável que satisfaz o pedido. Mostrar zero se atingida. Informar quando a regra não permitir a taxa.
3. Para meta em dinheiro, testar cada faixa válida. Como convenção proposta, exigir que o resultado **antes do arredondamento de exibição** cubra a meta. Para uma taxa positiva, usar o maior entre o início da faixa e o teto de `metaEmCentavos × 10000 / taxaEmPontosBase`. Considerar o realizado. Descartar candidatos fora da faixa e validar o menor viável com o motor. Tratar taxa zero, meta já satisfeita e faixas decrescentes explicitamente. Documentar se a empresa preferir a meta após arredondamento.
4. R$ 3.000,00 de comissão pedem R$ 30.000,00 pela convenção proposta. Com R$ 19.440,00 realizados faltam R$ 10.560,00. A R$ 810,00 por venda, 13 somariam R$ 10.530,00, ainda faltariam R$ 30,00. São necessárias 14. Combinar apenas ofertas válidas. Mostrar valor potencial separadamente.
5. Calcular ritmo com calendário e feriados acordados, indicar a inclusão do dia atual e tratar zero dias úteis ou ticket ausente sem dividir por zero. Estimar cenários apenas com base comparável, horizonte e erro histórico informados.

## Integridade comercial

**Hoje.** Nome e número brasileiro com DDD obrigatórios. Normalizar para +55. Telefone e WhatsApp podem coincidir na mesma ficha. Repetição entre fichas, inclusive arquivadas, é bloqueada. E-mail repetido pede revisão. A importação valida a seleção no servidor de forma atômica. Desfazer preserva registros editados e vinculados. Exclusão definitiva só de arquivados sem vínculos. Follow-up requer lead. Compromisso pode ser avulso. O funil exige venda para concluir, bloqueia perda com venda aberta e preserva etapas especiais. Ver [ações](../server/actions.ts).

**Próximas garantias.** Separar pessoa, negociação e venda. Uma venda anterior não pode ocultar pagamento pendente de outra negociação. Cada confirmação tem identidade estável. Repetir ou cancelar uma ação não duplica receita. Reconciliar pendências e identificar pagamentos por negociação. Registrar perda e reabertura para medir recuperação.

**Contato.** Separar temperatura de permissão. Suprimir sugestões comerciais para desinteresse e impedir prospecção após recusa explícita. Registrar origem, escopo e data, manter bloqueio após edição, mescla ou reimportação e exigir revisão autorizada para reversão. Não inferir pedido de retorno de uma tarefa interna. Preservar o histórico e distinguir cobranças contratuais de campanhas. Sem data confiável, propor esclarecimento. Ver [casos de teste](TEST_STRATEGY.md).
