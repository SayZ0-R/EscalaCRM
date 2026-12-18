# Custos e dependências externas

Consulta em 17/12/2026. Valores em dólar americano, sujeitos a alteração. Nenhum serviço pago foi contratado ou conectado na auditoria. Não há fatura observada, orçamento aprovado ou volume real medido.

## Preços de referência verificados

| Item | Referência pública | Alcance |
| --- | --- | --- |
| Execução local | O código possui SQLite, consultas locais, CSV e XLSX. Não exige pagamento a APIs externas para esse fluxo. | A máquina, energia, cópia protegida, manutenção e trabalho têm custos próprios. |
| Exemplo de IA | [GPT-5 mini na OpenAI](https://developers.openai.com/api/docs/models/gpt-5-mini) publica US$ 0,25 por milhão de tokens de entrada, US$ 0,025 para entrada em cache elegível e US$ 2,00 de saída. | Modelo ilustrativo. O servidor depende de OPENAI_MODEL configurado. Confirmar qualidade, entrada de imagem, saída estruturada e tabela do modelo escolhido. |
| Banco e autenticação | [Preços do Supabase](https://supabase.com/pricing) mostram Free a US$ 0 e Pro a partir de US$ 25/mês, com US$ 10 de créditos de computação no Pro. | O preço final depende de projetos, capacidade, uso e adicionais. Não descontar os créditos uma segunda vez. |
| WhatsApp | A [tabela oficial da plataforma](https://whatsappbusiness.com/products/platform-pricing/) diferencia mercado e categoria, com cobrança por mensagem tarifável entregue e hipóteses de gratuidade, como mensagens de serviço nas condições previstas. | Sem tarifa específica em reais validada para esta operação. Confirmar categoria, país, moeda, faixa, janela e eventuais custos de parceiro antes de orçar. |

## Hipóteses para comparar estratégias

Para texto, somar `(entrada normal × tarifa normal + entrada elegível em cache × tarifa de cache + saída × tarifa de saída) / 1.000.000`. Separar processamento de imagens e outras ferramentas conforme a unidade cobrada pelo provedor. Uma resposta atendida pelo cache interno do CRM evita a chamada por completo.

| Cenário hipotético mensal | Conta | Resultado parcial |
| --- | --- | ---: |
| 1.000 análises com 2.000 tokens normais de entrada e 300 de saída faturada cada | 2 milhões × 0,25 + 0,3 milhão × 2 | US$ 1,10 |
| 10.000 chamadas do mesmo tamanho | 20 milhões × 0,25 + 3 milhões × 2 | US$ 11,00 |
| Pro básico e 1.000 análises do primeiro cenário | 25 + 1,10 sem excedentes | US$ 26,10 |

São exemplos aritméticos. O contexto atual comporta até 60 mensagens longas, então o consumo pode ser bem maior. Não incluem imagens, reenvios, tokens adicionais, hospedagem da API, arquivos, saída de rede, filas, e-mail de recuperação, logs, backups, domínio, suporte, parceiro Meta, câmbio, tributos, tarifas de pagamento ou mão de obra. Para um orçamento em reais confirmar data do câmbio e contratos.

### Modelo de orçamento do piloto

1. Medir volume de leads, arquivos, páginas, imagens, eventos, conversas únicas, atualizações relevantes e solicitações efetivas. Medir tokens faturáveis por tarefa com mediana e percentil 95. Usar dados sintéticos até aprovação do tratamento.
2. Projetar custo de IA pelo número de análises necessárias. Comparar chamada a cada evento com uma análise por conversa alterada sob demanda. Não pressupor economia fixa, pois agrupar texto também muda o tamanho de entrada.
3. Calcular WhatsApp por soma de entregas tarifáveis por mercado e categoria multiplicadas pelas tarifas vigentes, mais eventual adesão, mensalidade ou margem do parceiro. Separar serviço da plataforma de chamadas à IA.
4. Cotar infraestrutura por ambiente, armazenamento, transferência e restauração. Para assinatura, estimar margem por empresa após frações de custo fixo, uso variável, suporte, inadimplência e tributos. Só então propor planos e preço.

## Proteções recomendadas

A contagem agregada em `server/intelligence.ts` pode deixar de refletir tentativas cobradas que falharam ou conflitaram na gravação. Não usá-la como fatura. Guardar modelo, tarefa, mês, versão da tarifa, consumo faturável e identificador da solicitação, sem conteúdo pessoal. Reservar estimativa antes da chamada e reconciliar com a fatura. Definir orçamento por organização e teto por operação, alertas e interrupção controlada de novas chamadas pagas. Manter as funções locais. Avaliar modelo local apenas se custo de hardware, manutenção, privacidade e qualidade justificarem.
