# Regras de negócio

## Leads, importação e agenda

Nome e telefone brasileiro com DDD são obrigatórios. Os telefones são normalizados em E.164. Telefone e WhatsApp podem coincidir na mesma ficha. Se o número pertencer a outro contato, inclusive arquivado, o cadastro é bloqueado. Um e-mail repetido exige confirmação.

A planilha usa a primeira aba. O importador procura o cabeçalho entre as primeiras dez linhas e exibe o mapeamento para revisão. O usuário pode corrigir campos e desmarcar linhas. Uma linha inválida ou duplicada fica de fora. Os registros extraídos de imagens exigem revisão. Um erro na validação final impede a gravação de todo o lote.

Desfazer remove somente contatos intactos criados naquele lote. Edições, arquivamento, mudanças de etapa e vínculos preservam o contato. Exclusão manual definitiva é restrita a contatos arquivados sem vínculos. O histórico de vendas é mantido.

O quadro usa identificadores de etapa estáveis. Etapas especiais de entrada, pagamento, conclusão e perda podem mudar de nome e posição, mas precisam existir. Uma etapa ocupada deve ser esvaziada antes da exclusão. Mover para conclusão exige o formulário de venda. Uma venda vinculada em aberto deve ser encerrada antes de marcar uma perda.

Compromissos podem ser avulsos. Follow-ups precisam de um lead. Datas e horas comerciais seguem São Paulo. A central exibe pendências de hoje e atrasadas. As oportunidades consideram etapa, retornos, temperatura, pontuação revisada e valor potencial.

## Vendas, recebimentos e metas

- O valor final é o preço menos o desconto fixo ou percentual. Os cálculos usam centavos e pontos-base. O desconto percentual é arredondado para o centavo mais próximo, com meio centavo para cima. O resto da divisão das parcelas vai para a primeira parcela.
- Uma venda **confirmada** compõe faturamento, comissão e metas pelo valor final no mês da venda. A instituição recebe o dinheiro. O vendedor registra as condições comerciais e a confirmação. O CRM não presume quitação.
- Uma venda pendente fica fora do faturamento. O estado parcialmente pago permanece apenas no histórico legado. A existência de uma operação pendente mantém a ficha na etapa de espera mesmo com outra venda confirmada.
- **Canceladas e estornadas** permanecem no histórico e ficam fora dos totais. Se não houver outra confirmação para o cliente, ele volta a aguardar pagamento se houver venda aberta ou à negociação em caso contrário.
- A tela financeira agrupa as vendas pela data de fechamento. Não há um livro de recebimentos por data de liquidação. A comissão recebida é o total informado para o mês. Um estorno posterior pode gerar saldo a compensar.
- O ticket médio usa vendas confirmadas. A projeção do mês atual extrapola o valor realizado pelos dias transcorridos. O potencial das propostas abertas é apresentado separadamente.

Ver também [catálogo, proposta e cadastro reserva](VENDEDOR.md). A matrícula interna não confirma venda ou recebimento.

## Comissão retroativa

| Faturamento elegível do mês | Alíquota sobre o total |
| --- | --- |
| Até R$ 10.000,00 | 5% |
| R$ 10.000,01 a R$ 19.999,99 | 7% |
| A partir de R$ 20.000,00 | 10% |

A regra inicial pode ser substituída a partir de um mês futuro. A versão em vigor é a de início mais recente anterior ou igual ao mês apurado. Alterações de status, desconto ou data recalculam os meses envolvidos. A base atual é o valor final confirmado.

Em uma janela parcial, a alíquota vem do mês inteiro. O valor no intervalo é a diferença entre as comissões arredondadas dos acumulados até o fim e antes do início. Assim, a soma de dias contíguos coincide com a apuração mensal.

Com R$ 19.440,00, a comissão é R$ 1.360,80. Uma venda de R$ 810,00 eleva o total a R$ 20.250,00 e a comissão a R$ 2.025,00. O ganho adicional é R$ 664,20.
