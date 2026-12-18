# Escala CRM · definição de produto

**Atualização do responsável após a auditoria.** A instituição recebe os pagamentos. O vendedor registra as vendas, propostas, alunos, cursos e matrículas internas. O CRM deve permitir a atualização dos cursos por foto ou print, proposta comercial em imagem e cadastro reserva preenchido pelo aluno. O acesso do gerente inclui faturamento geral e marketing cadastra e distribui leads. Essa definição prevalece sobre os itens anteriores de caixa e recebimento do aluno. Consulte [fluxo e limites atuais](VENDEDOR.md).

Revisão de 17/12/2026 baseada no planejamento fornecido pelo responsável. Este documento descreve o destino do produto. A [matriz](FEATURE_MATRIX.md) identifica o que já existe. O [diagnóstico](PROJECT_AUDIT.md) propõe a ordem das entregas.

## O problema e o resultado desejado

Um consultor de educação recebe contatos em outro painel, copia os dados, conversa pelo WhatsApp Business no celular corporativo e no computador, tenta lembrar quem pediu retorno e calcula quanto vai receber. O Escala deve permitir que ele importe uma vez, encontre cada negociação, saiba o próximo passo e confira o efeito de uma venda na comissão.

O primeiro público vende cursos técnicos por competência, profissionalizantes, graduação e outros produtos educacionais. Preservar o vocabulário de curso na interface inicial. Usar produto e oferta no modelo para adaptar o negócio a outros segmentos. A expansão planejada é por assinatura, com espaços separados por organização.

### Como saber se ajuda

Comparar a rotina atual com o CRM em ensaios voluntários com dados fictícios. Usar a mesma lista com duplicatas, uma conversa com data, uma recusa e uma venda perto da faixa. Contar campos redigitados, erros de cadastro, retornos perdidos e divergências financeiras por cenário. Registrar feedback e passos da interface, sem medir a atividade individual em produção. Estabelecer a linha de base no piloto antes de prometer economia de tempo ou conversão.

### Limites do produto

- Facilitar decisões com histórico verificável, poucos cliques, ações reversíveis, privacidade e controle humano. Separar fatos, sugestões e simulações. Exibir ausência de dados.
- Excluir vigilância, abordagens por dia, ociosidade, tempo de resposta do vendedor, horários de trabalho, atividade individual, ranking e tempo conectado ao WhatsApp. Datas de negócio e auditoria restrita servem à integridade dos registros.
- Não capturar sessões, disparar mensagens automaticamente, criar descontos ou completar informações ausentes. Acesso a dados, compartilhamento e integração dependem da autorização aplicável.
- Manter cadastro, agenda, vendas e contas disponíveis sem IA e sem a Meta no modo local. O MVP precisa ser útil nessa condição.

## Jornada de ponta a ponta

1. **Receber** uma planilha, imagem autorizada ou cadastro manual. Mostrar uma prévia com contagens, erros e duplicatas. O usuário decide o que entra.
2. **Qualificar** na ficha única. Reutilizar telefone, interesse e oferta. Ver a última conversa e indicar se pode haver contato comercial.
3. **Organizar** cada negociação no funil. Mostrar retorno, pendências e valor. Abrir WhatsApp ou registrar conversa manual com data original.
4. **Agir** sobre a fila de hoje, com motivo e origem. Revisar sugestões de mensagem e agendamento. Respeitar recusas mesmo após uma reimportação.
5. **Fechar** com uma condição cadastrada. Confirmar a venda uma vez e separar o que foi vendido do que entrou no caixa. Atualizar o histórico.
6. **Planejar** usando o painel, a comissão do mês, as faixas e os cenários. Retornar da métrica aos registros que a compõem.

## Requisitos funcionais

| ID | Área | Comportamento desejado e verificação |
| --- | --- | --- |
| PR01 | Visão geral | Mostrar mês e ano, comissão apurada, recebida e pendente, vendas, ticket, progresso e saldo da meta, propostas, pagamentos aguardados, previsão de fechamento e de comissão. Todo valor traz período e origem. |
| PR02 | Gráficos e prioridades | Evolução de receita, comissão e metas, comparação mensal, distribuição por produto, forma, perda, origem e valor por etapa. Mostrar últimas vendas, compromissos, retornos pendentes, oportunidades, cobranças e recomendações justificadas. Separar projeção de realizado. |
| PR03 | Cadastro | Nome completo, telefone, WhatsApp, e-mail, cidade, UF, curso, produto, origem, escolaridade, experiência e duração, área, profissão, empresa, proposta, condição, etapa, temperatura, nota estimada, objeções, observações, tags, criação e próximo retorno. Permitir qualificação progressiva. |
| PR04 | Relacionamento | Pesquisa instantânea, filtros combináveis, ordenação por relevância explicável, seleção e ações em massa, colunas, edição, arquivo, restauração e exclusão controlada. Ficha com histórico de compras, negociações, alterações, documentos, conversas e atalhos para WhatsApp e venda. Detectar duplicidade e revisar campo a campo antes de mesclar. |
| PR05 | Planilhas | CSV e XLSX, cabeçalhos inferidos, mapeamento manual, normalização, validação, revisão por linha, progresso, relatório de erros, confirmação, histórico, exportação e desfazer seletivo. Tratar centenas e milhares por lote mensurado. Não apagar edições ou vínculos posteriores. |
| PR06 | Capturas e sistemas de origem | Seleção, arrastar ou Ctrl+V de print com várias linhas. Extrair nomes, telefones, cursos, e-mails, cidades, datas, origem, observações e campos reconhecíveis. Marcar ilegibilidade por campo. Exigir confirmação antes de transmitir e antes de gravar. Usar a mesma prévia das planilhas. Avaliar exportação autorizada e API oficial do painel com ID de origem e resolução de conflitos. |
| PR07 | Negociações | Quadro configurável com arraste e alternativa por teclado. Card com cliente, produto, valor, temperatura, retorno, objeção, tags e recomendação quando disponível. Somar valor por etapa e distinguir encerradas. Ao mover, atualizar histórico e pendências. Concluir abre venda preenchida. Cancelar mantém o estado anterior. |
| PR08 | Conversas | Preservar o uso do celular e validar o computador compatível. Link manual e texto colado com autor, data e prévia. Na integração oficial, trazer somente eventos e histórico autorizados, associar com segurança, indicar lacunas, permitir análise por negociação. Ver [WhatsApp](WHATSAPP_INTEGRATION.md). |
| PR09 | Diagnóstico individual | Resumir interesse, intenção, objeções, produto, condições, último fato, sinais, lacunas, retorno e ação com fonte e confiança. Distinguir preço, salário, limite, validade, pendência documental, pagamento, recusa e incerteza. Revisão antes de aplicar. Ver [estratégia de IA](AI_STRATEGY.md). |
| PR10 | Assistente | Consultas em português no escopo autorizado. Localizar clientes, motivos de perda, pagamentos, retornos, metas e simulações. Exibir filtros e fonte. Pedir esclarecimento em ambiguidade. Preparar alterações e envios somente para confirmação explícita, com nova validação no servidor. |
| PR11 | Oportunidades | Filtrar fechamento, pagamento, salário, limite, retorno pedido, objeção financeira, dúvida, documentação, recuperação, maior valor e outros produtos. Exibir nome, curso, valor, temperatura, nota, justificativa, resumo, próximo passo e abordagem. Permitir abrir WhatsApp, gerar mensagem, registrar venda e avaliar como útil, incorreta, resolvida ou irrelevante. |
| PR12 | Retornos | Distinguir pedido do cliente de lembrete interno. Interpretar datas no instante original, mostrar trecho e confiança, permitir confirmar, corrigir data e hora, reagendar, cancelar, concluir, redigir mensagem e abrir conversa. Bloquear prospecção recusada. |
| PR13 | Redação comercial | Configurar consultor, empresa, assinatura, catálogo, condições, valores autorizados, informações institucionais e estilo. Oferecer mensagens curtas editáveis para primeiro contato, apresentação, qualificação, curso, valores, objeções, recuperação, retorno, fechamento, documentação, pagamento e pós-venda. Tons profissional, natural, consultivo, direto, informal, persuasivo e objetivo. Os nomes de exemplo do briefing não são dados padrão. |
| PR14 | Conhecimento | Manter versões aprovadas de cursos, produtos, valores, condições, descontos, requisitos, documentos, procedimentos, prazos, perguntas, objeções, argumentos, modelos, materiais e PDFs. Consultar fonte institucional vigente antes de afirmar condições ou validade de certificados. Separá-la das fichas. Sem fonte, indicar o que precisa ser confirmado. |
| PR15 | Venda | Cliente e negociação, curso ou produto, preço original, desconto, final, forma, parcelas e valores, data, status, observações, comprovante e origem. Pix, crédito, débito, boleto, transferência, dinheiro e outros. Aplicar oferta à vista ou parcelada. Confirmar, ajustar, cancelar e estornar com histórico. Reconciliar ficha, funil, painel, receita, metas, comissão e relatórios. |
| PR16 | Comissões | Apurar retroativamente por mês, mostrar taxa, faixa seguinte, distância, recebida, saldo, evolução mensal e anual, versões e simulador. Sinalizar salto ao simular ou preparar venda. Documentar política configurável de parcelamento e reversões. Ver [regras](BUSINESS_RULES.md). |
| PR17 | Metas | Faturamento mensal e anual, comissão pessoal, quantidade de vendas, produto e intervalo personalizado. Exibir realizado, percentual, saldo, dias corridos e úteis, média necessária por dia útil, ticket, quantidade estimada de vendas e distância até a faixa. Planejar de trás para frente, com combinações de ofertas e negociações elegíveis. |
| PR18 | Projeções | Cenários conservador, esperado e otimista com histórico, premissas, data de corte e limites. Informar insuficiência de dados. Simulações podem funcionar sem histórico quando o usuário fornece os valores. |
| PR19 | Relatórios | Receita por mês, produto e origem, comissões, ticket, descontos, cancelamentos, estornos, pendências e evolução. Produtos por volume e receita, objeções, perdas, formas, maiores negociações, origens e recuperações. Exportar PDF, Excel e CSV com filtros. Narrativas rastreáveis a agregações e registros, sem inferir causas de coincidências. |
| PR20 | Agenda | Compromissos, follow-ups, reuniões, pagamentos, documentos e lembretes pessoais. Exibir dia, semana, mês, lista e atrasados. Manter vínculo e evitar criar duas tarefas pelo mesmo evento. |
| PR21 | Notificações | Preferências pessoais por tipo para retorno próximo, pagamento, meta, mudança de faixa, oportunidade, importação, erro de integração e pendência comercial. Abrir registro, marcar lida e evitar repetição. |
| PR22 | Plataforma | Interface responsiva e acessível, espaços separados, contas recuperáveis, perfis de acesso, documentos privados, custos e limites claros, restauração verificável. Assinatura somente após validar uso real e suporte. |

As dez etapas iniciais são Novo lead → Primeiro contato → Qualificação → Interesse identificado → Proposta apresentada → Em negociação → Aguardando documentação → Aguardando pagamento → Venda concluída ou Venda perdida. As duas últimas representam desfechos alternativos.

## Recorte recomendado

O primeiro piloto individual deve provar PR03–05, PR07–08 manuais, PR12 manual, PR15–16 e leitura básica de PR01 e PR17, com bloqueio de contato, acesso restrito e recuperação testada. Se o painel só fornecer imagens, antecipar a prova de PR06 com capturas sintéticas. A [sequência proposta](../ROADMAP.md) mantém IA, coexistência e assinatura como entregas verificáveis e independentes do ganho imediato.
