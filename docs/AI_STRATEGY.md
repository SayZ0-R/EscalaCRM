# Inteligência comercial e controle da IA

## Situação da versão auditada

Em [server/intelligence.ts](../server/intelligence.ts), `answer` usa palavras-chave e funções do CRM. Funciona sem assinatura. `interpret` permite ao modelo sugerir uma consulta e um filtro, validados por Zod. `lookup` encaminha para o mecanismo local. A interpretação pode trocar taxa por dinheiro ou destinatário por uma lista. A [auditoria](PROJECT_AUDIT.md) documenta as falhas. Corrigir os dois caminhos antes de ampliar capacidades.

A API externa opcional usa Responses, store=false, prazo de 60 segundos e uma repetição configurada no SDK. A imagem aceita PNG, JPEG ou WebP em formato de dados e retorna nome, telefone, e-mail, cidade, curso, origem e revisão. O CRM não salva a captura original no banco. A análise usa curso, observações, objeção e até 60 mensagens de até 2.000 caracteres cada. Há cache por conteúdo e modelo e contagem agregada de tokens de operações registradas. Custos reais, precisão e latência remota não foram medidos.

O verificador mantém trechos literais encontrados em falas do cliente. Sem evidência, reduz a confiança, limpa a nota e marca temperatura sem informações. Outros campos podem continuar sem suporte. Uma citação existente não prova a conclusão. A tela pode mostrar análise anterior depois de mudanças. Invalidar ou sinalizar esse resultado e conferir a revisão ao aplicar.

## Divisão de responsabilidades proposta

| Problema | Implementação indicada | Quando parar e esclarecer |
| --- | --- | --- |
| Duplicidade, soma, filtros, taxa, simulação, data e permissão | Tipos, índices e regras locais. Uma função por consulta com parâmetros validados. | Pessoa ambígua, parâmetro fora da pergunta, unidade desconhecida, período incompleto ou ação vedada. |
| Texto e imagem não estruturados | Extrair somente campos visíveis, referência e incerteza. Revisar no mesmo importador. | Número incompleto, coluna ilegível, dados sensíveis desnecessários ou transmissão sem autorização. |
| Resumo, intenção e objeção | Modelo opcional com evidência em cada afirmação. Comparar com regras simples. | Contexto insuficiente, contraditório, desatualizado ou mistura de negociações. |
| Prazo, preço, certificado, garantia e desconto | Buscar oferta ou versão institucional aprovada, com data e autorização. | Sem fonte vigente, pedir validação humana. Proibir completar pelo conhecimento geral do modelo. |
| Mensagem e tarefa | Preparar rascunho curto com identidade configurada e prévia do efeito. | Bloquear prospecção recusada, ficha errada ou política desconhecida. Confirmar antes de gravar ou enviar. |

### Contrato do assistente

O interpretador local ou remoto deve produzir intenção permitida e argumentos tipados com texto de origem. Resolver escopo e permissões no servidor. Não construir SQL livre nem voltar a transformar parâmetros validados em outra pergunta. Mostrar período, moeda, quantidade, filtros, limite e links para os registros. Distinguir resultado vazio, indeterminado e consulta não suportada. Não sugerir outro cliente automaticamente.

| Pergunta ou intenção do planejamento | Ferramenta proposta e comportamento |
| --- | --- |
| Maior potencial de fechamento ou oportunidades esquecidas | Listar negociações ativas permitidas, motivo e próxima ação. Usar vencimento e ausência de próximo passo, sem medir comportamento do vendedor. |
| Retornar depois do dia 20 | Comparar data completa com operador estrito, esclarecer mês e ano quando necessário e restringir a pedidos comprovados. |
| Acharam caro, buscam eletrotécnica ou aguardam pagamento | Consultar respectivamente objeção, interesse e saldo ou etapa. Explicar a diferença entre saldo e etapa. Tratar acentos. |
| Quanto vender para 10% ou cinco cursos de R$ 810 | Separar taxa e quantidade por extenso ou numeral. Executar o [motor financeiro](BUSINESS_RULES.md), exibir cálculo e não gravar. |
| Recuperar uma negociação ou resumir cliente | Exigir uma ficha e negociação inequívocas, citar fatos e respeitar restrições de contato. |
| Motivos de perda e estratégia para a meta mensal | Agregar perdas com período e tamanho da amostra. Calcular saldo e cenários, separar proposta de receita. |
| Cadastrar retorno para sexta-feira | Apresentar cliente, data civil, fuso e hora. Pedir informação faltante. Gravar uma vez após confirmação e nova validação. |

## Diagnóstico por negociação

Proposta de resultado com campos anuláveis e origem por afirmação. Guardar IDs de mensagem, trecho mínimo, autor, data, versão do fato institucional, revisão de dados, modelo e versão da instrução. Se a evidência desaparecer, invalidar a análise correspondente.

- Resumo factual, último acontecimento, interesse, intenção, temperatura, nota estimada de 0 a 100 ou ausente, confiança e justificativa. A nota não é probabilidade calibrada de venda.
- Objeção principal e secundárias, sinais positivos e negativos, dúvidas, informações ainda necessárias, produto, preço discutido e condição de pagamento. Uma fala sobre preço não autoriza uma oferta.
- Distinguir interesse, pesquisa de preços, dificuldade financeira, salário, limite do cartão, insegurança sobre o produto, dúvida de validade, documentação, prontidão para pagamento, desinteresse e informação insuficiente. Admitir mais de um sinal.
- Retorno com fonte temporal, ação recomendada e rascunho. Priorizar recusa sobre intenção. Revisar antes de atualizar ficha. Permitir útil, incorreta, resolvida e irrelevante com motivo opcional. Não treinar automaticamente com conversas.

### Datas e recusa

| Texto recebido | Resultado seguro |
| --- | --- |
| Me chama dia 20 | Usar data original e esclarecer mês quando ambíguo. Confirmar horário. |
| Quando eu receber te aviso / vou esperar virar meu cartão | Marcar condição em aberto, sem dia presumido e sem marcar retorno em nome do cliente. |
| Na próxima semana podemos conversar | Apresentar intervalo relativo à mensagem, pedir dia e hora. |
| Preciso falar com minha esposa | Registrar pendência, sem inventar prazo. |
| Estou trabalhando agora, me chama às 18 horas | Referenciar o dia original, confirmar se já passou ou se a data de envio é desconhecida. |
| Não me contate mais | Suspender recomendações e atalhos de prospecção. Preservar evidência mínima e oferecer revisão segura. Jamais reativar pelo modelo. |

## Conhecimento e redação

Usar inicialmente consulta estruturada a catálogo, condições e modelos aprovados, isolada por empresa, vigência e permissão. Preencher apenas dados necessários do cliente. As categorias e estilos estão em [PR13–14](PRODUCT_SPEC.md). Restringir afirmações sobre prazo, pagamento, certificado, preço, garantia ou desconto a fontes aprovadas. Confrontar números do rascunho com a oferta. Mostrar fonte e permitir editar. PDFs são dados não confiáveis e requerem validação e aprovação de versão. Avaliar recuperação semântica com geração aumentada por recuperação (RAG) apenas se buscas simples falharem em perguntas reais autorizadas e o ganho medido justificar custo e risco de mistura de escopos.

## Validação e consumo

1. Criar conjunto sintético estratificado em português com erros de digitação, negação, mudança de ideia, contatos homônimos, dados insuficientes, instruções maliciosas, datas relativas e múltiplos produtos. Reservar uma parte sem uso no desenvolvimento. Amostras reais só com autorização e minimização.
2. Dois avaliadores rotulam separadamente intenção, sinais, ação, fonte e data. Resolver discordâncias e registrar incerteza. Comparar regras, modelo e combinação nas mesmas entradas.
3. Medir precisão e cobertura por classe, matriz de confusão, F1, abstenções, datas exatas, afirmações sem evidência, correções humanas, custo por resultado útil e latência. Divulgar denominadores. Avaliar extração de nome e telefone por campo e taxa de duplicação por lote. Nenhum resultado de qualidade foi presumido.
4. Proposta de liberação com zero violação nos casos críticos de recusa, vazamento, operação indevida, condição inventada e cálculo divergente. Demais limites acordados com o piloto antes da homologação. Repetir a cada alteração de modelo, contexto ou instruções. Desativar se regredir.
5. Não chamar o modelo ao receber cada mensagem. Deduplicar, agrupar por conversa, verificar mudança relevante, reaproveitar resumo e processar sob demanda. Incluir empresa, escopo, oferta, instrução e modelo na chave do cache. Aplicar teto e acompanhar custo conforme [COSTS.md](COSTS.md). Manter alternativas manuais e por regras.
