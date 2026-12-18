# Escala CRM · tarefas priorizadas

## Revisão do fluxo do vendedor

- F1 substituído. A instituição recebe e concilia os pagamentos. O registro comercial sem baixa pelo consultor foi implementado. Em F2 manter o histórico de comissões do vendedor e reversões de venda.
- C1 parcial. Uma operação pendente mantém a ficha visível mesmo com venda anterior. Ainda falta funil por negociação.
- C2 parcial. Cadastro de curso, leitura local de imagem com revisão, atualização de preço e proposta PNG entregues. Faltam ofertas com vigência e regras institucionais.
- A1–A4 parciais. Foram corrigidos exemplos de taxa, quantidade, destinatário sem correspondência, recusa direta e filtros. Falta autorização de contato persistente e independente, interpretação completa de datas e revisão de todos os caminhos.
- P0 antes do uso externo. O cadastro reserva e a matrícula interna foram implementados em modo de teste local. Separar a API do aluno, proteger dados, validar campos e retenção, autenticar consultores e testar isolamento antes de gerar links externos. Definir se haverá integração com o sistema da instituição.
- S3 ampliado para incluir gerente com faturamento consolidado e marketing com cadastro e distribuição de leads. Ver [perfis e testes](docs/VENDEDOR.md).

Proposta original de 17/12/2026. Os estados acima prevalecem. As funcionalidades comprovadas estão na [matriz](docs/FEATURE_MATRIX.md). Sequência, dependências e condições de conclusão no [roadmap](ROADMAP.md). P0 é essencial para funcionamento seguro no escopo indicado, P1 é alta prioridade, P2 é melhoria importante e P3 é evolução futura. Um bloqueio de produção não impede ensaios locais fictícios.

## Primeira entrega · 0.1.1

| ID | Prioridade | Trabalho | Aceite verificável |
| --- | --- | --- | --- |
| A1 | P0 | Separar desinteresse de proibição explícita de contato. Registrar restrição, motivo, origem, data e revisão. Centralizar autorização em regras compartilhadas e servidor. Remover ações comerciais indevidas da ficha, mensagens, painel, fila e retornos. | Recusa explícita impede sugestão, contato e tarefa de prospecção por tela e API. Suspender em caso de dúvida para revisão, sem apagar dados. Editar, arquivar, restaurar e reimportar não reativam um bloqueio. Reversão explícita e auditável. |
| A2 | P0 | Separar taxa, dinheiro, número de unidades, preço unitário e período. Aceitar numeral e quantidade por extenso nos casos do briefing. Reutilizar o motor em ambos os caminhos do assistente. | Com R$ 19.440 responder que faltam R$ 560 para 10%. Do zero, cinco cursos de R$ 810 dão R$ 4.050 de receita e R$ 202,50 de comissão. Sem gravação e sem número improvisado quando faltar informação. |
| A3 | P0 | Resolver filtros de cliente, data, objeção e pagamento sem usar os primeiros contatos como alternativa. Distinguir lembrete interno de pedido do cliente e guardar a origem. | “Depois do dia 20” respeita mês, ano e comparação estrita. Pergunta incompleta pede contexto. Sem correspondência ou com homônimos não há rascunho. “Caro” e “aguardando pagamento” trazem apenas registros pertinentes. |
| A4 | P0 | Criar regressões antes das correções e reaplicar em teste puro, API e interface. Incluir singular de venda, plano externo simulado e regra de R$ 25 mil. | Reproduzir falhas do [roteiro](docs/TEST_STRATEGY.md), vê-las passar após correção, manter suíte anterior, build e lint. Confirmar leitura do espaço legado sem perda. |

Executar A4 antes e durante A1–A3. Não ativar provedor externo para esta entrega. A aprovação desta etapa não autoriza publicação, contratação ou uso de dados reais.

## Fundação e piloto comercial · 0.2

| ID | Prioridade | Trabalho e dependência | Aceite verificável |
| --- | --- | --- | --- |
| S1 | P0 antes de dados reais | Documentar titular e finalidade, proteger sessão local, diretórios e cópias, definir retenção e recuperação. Definir necessidade de conta remota. | Acesso não autorizado recusado no modo escolhido. Restaurar cópia em base separada e conferir saldos, histórico e restrições. Aprovar dados permitidos. |
| S2 | P0 antes de documentos reais | Validar conteúdo e tamanho de anexos e planilhas, extrair arquivos do estado após definir destino privado. | Arquivo inválido recusado sem gravação. Acesso privado por vínculo, integridade verificada e expiração testada. |
| D1 | P0 | Versionar o formato persistido, criar conversores e cópias de referência para mudanças A1, C1 e F1. Compatibilidade aditiva já na 0.1.1. | Abrir base anterior, migrar duas vezes sem duplicar, simular interrupção e recuperar sem perda de centavos ou vínculos. |
| C1 | P0 | Introduzir negociação independente por cliente e vincular venda, tarefa e comprovante. Fechamento idempotente. Depende de D1. | Confirmar primeira venda e manter segunda pendente visível. Repetir confirmação sem duplicar e estornar uma sem alterar a outra. |
| C2 | P1 | Catálogo com curso, produto, oferta, vigência e condições. Completar profissão, duração de experiência e proposta. Reaproveitar na ficha e venda. | Selecionar R$ 810 à vista ou 12 × R$ 75. Guardar total correto e preservar venda antiga após trocar preço do catálogo. |
| C3 | P1 | Revisar mescla, seleção, filtros, ordenação e ações em massa. Depende de A1 e C1. | Prévia por campo, conflitos de telefone, restrição mais segura preservada, históricos íntegros e contagem da seleção visível. |
| I1 | P1 | Antecipar revisão de importação por ser a entrada principal. Diferenciar seleção, exclusão e erros. Adicionar progresso, filtro de inválidos e exportação de rejeições. | Uma válida, uma inválida e uma duplicada resultam em uma a importar. Corrigir, importar e desfazer mantendo edições. Repetir com 2.000 registros também no navegador. |

## Inteligência financeira · 0.3

| ID | Prioridade | Trabalho e dependência | Aceite verificável |
| --- | --- | --- | --- |
| F1 | P0 | Aprovar política de caixa. Parcelas, baixas, recebimento explícito, comprovantes e ajustes com data. Depende de C1. | Venda parcelada não presume quitação silenciosa. Baixas parciais, centavos residuais, cancelamentos e devoluções conciliam por data. |
| F2 | P0 | Versionar base, estorno e competência. Manter taxas padrão. Registrar pagamentos de comissão e ajustes em histórico. Depende de F1 e política aprovada. | Tabela obrigatória, troca de mês e regra futura passam. R$ 33 corrigidos para R$ 40 deixam trilha e saldo correto. Estorno gera compensação explicável. |
| F3 | P1 | Planejamento reverso, dias úteis, períodos, metas por produto e quantidade, combinações e alerta de salto. Depende de C2 e F2. | R$ 3.000 de comissão apontam R$ 30 mil na regra definida. Tratar dias úteis zerados, ticket ausente e saltos de faixa. |
| F4 | P1 | Alinhar período de metas, tabela, totais, filtros, caixa e exportação. Exibir realizado, saldo e proposta separadamente. | Cada indicador mostra recorte e origem. CSV reconcilia com o mesmo recorte da tela sem recalcular taxa mensal pelo filtro. |

## Automação e organização · 0.4–0.5

| ID | Prioridade | Trabalho e dependência | Aceite verificável |
| --- | --- | --- | --- |
| I2 | P1 · 0.4 | Expandir imagem multicadastro com data, observação e confiança por campo. Depende de I1, S2, orçamento e amostras autorizadas. | Colar, soltar e selecionar convergem para a mesma revisão. Ilegíveis não são inventados. Falha preserva alternativa manual. Homologar com capturas sintéticas. |
| I3 | P3 · 0.4 | Identificar fornecedor e formato disponível. Priorizar exportação autorizada e estudar API oficial com chave de origem. | Registrar decisão de viabilidade. Se habilitado, repetir sincronização sem duplicação e revisar conflitos. Não bloquear MVP por API ausente. |
| O1 | P1 · 0.5 | Adicionar etapa documental preservando funis personalizados. Incluir objeção, valor, retorno e recomendação quando existir. | Dez etapas para espaço novo. Funis antigos preservados. Arraste e seletor equivalentes. Teclado e toque verificados. |
| O2 | P1 · 0.5 | Guardar data original e autor na colagem. Tipos de compromisso, critérios de vencimento, semana, mês, cancelamento, lembretes e notificações individuais. | Casos temporais do briefing sem data inventada. Confirmar, editar, cancelar e concluir. Nenhum alerta repetido ou prospecção bloqueada reativada. |
| O3 | P1 · 0.5 | Fila explicável por negociação com onze categorias, resumo, ações e avaliação. Depende de A1, C1 e O2. | Mostrar origem da prioridade e permitir útil, incorreta, resolvida e irrelevante. Confirmação e restrições permanecem em todos os atalhos. |

## IA, plataforma e WhatsApp · 0.6–0.7

| ID | Prioridade | Trabalho e dependência | Aceite verificável |
| --- | --- | --- | --- |
| AI1 | P1 · 0.6 | Perfil comercial, fontes aprovadas, versões, busca institucional, modelos por categoria e tom. Depende de C2 e S2. | Sem condição ou certificado inventado. Citar fonte vigente. Bloquear acesso a material de outro escopo. |
| AI2 | P1 · 0.6 | Diagnóstico contextual com evidência por afirmação, lacunas e revisão. Criar avaliação rotulada. Depende de AI1, AI4 e O2. | Comparar com regras simples, testar recusas e abstenção, invalidar análise desatualizada. Publicar resultados da avaliação antes de liberar. |
| AI3 | P2 · 0.6 | Assistente com prévia de ação, confirmação limitada a dados e versão, autorização e idempotência. | Um retorno confirmado uma vez. Cancelar ou repetir não altera novamente. Nenhum envio ou exclusão implícita. |
| AI4 | P0 antes de consumo pago | Aplicar desde I2. Limites, custo por tarefa, tarifa versionada, fila, cache e contingência. Avaliar opção local. | Rajada de mensagens não dispara uma chamada por mensagem. Cota impede gasto adicional. Uso reconciliado e funções manuais disponíveis. |
| D2 | P0 antes de equipe | Executar transição relacional por domínio, leitura paginada, anexos privados, fila durável e auditoria. Depende de D1. | Conferir migração e volta. Uma edição não devolve toda a base. Tratar reentrega e conflito entre sessões. |
| S3 | P0 antes de acesso remoto | Autenticação, recuperação, sessões, membros, perfis, RLS e isolamento, em conjunto com D2. | Duas organizações de teste não se leem nem por API, SQL autorizado ao cliente, arquivo, cache, exportação ou trabalho assíncrono. |
| W1 | P1 · 0.7 | Verificar elegibilidade, parceiro, inscrição, dispositivos e custo com número de homologação. | Decisão registrada e autorizada sobre celular e Web, impacto no Windows e saída. Sem risco ao número corporativo. |
| W2 | P1 · 0.7 | Recepção oficial por organização, ecos, histórico disponível, deduplicação, associação e revogação. Depende de D2, S3 e W1. | Entrada e saída suportadas aparecem uma vez. Canal inválido recusado. Sem telefone ou permissão, não associar indevidamente. |
| W3 | P2 · 0.7 | Mídia privada e envio confirmado sujeito a finalidade, permissão, política e orçamento. | Comprovar bloqueio de recusa, controle de repetição, registro de status e recuperação de indisponibilidade. |

## Validação comercial · 0.8–1.0

| ID | Prioridade | Trabalho | Aceite verificável |
| --- | --- | --- | --- |
| R1 | P1 · 0.8 | Distribuições comerciais e financeiras, perdas e recuperações, descontos, origem e exportação PDF, XLSX e CSV. | Valores e filtros idênticos entre arquivos e painel. Voltar do indicador aos registros autorizados. |
| R2 | P2 · 0.8 | Cenários com premissas e validação histórica. Narrativas baseadas em métricas aprovadas. | Separar fato e previsão, evidenciar fontes, abster-se sem histórico. Comparar previsão com meses posteriores. |
| QA1 | P0 · 0.9 | Testar volume, recuperação, interrupção, permissões, retenção, observabilidade e custos. | Evidência de recuperação, integridade e limites aceitos em carga representativa. Falhas acionáveis sem dados pessoais nos logs. |
| QA2 | P1 · 0.9 | Piloto assistido e avaliação acessível em diferentes dispositivos. | Completar importar → atender → retornar → fechar → conferir comissão sem bloqueios críticos, com revisão do consultor. |
| B1 | P1 · 1.0 | Validar proposta de valor, preço, planos, cotas e assinatura em ambiente de teste. | Simular ativação, renovação, falha e cancelamento idempotentes. Margem e limites compreendidos. |
| B2 | P0 antes de comercializar | Aprovar suporte, contratos, privacidade, implantação, reversão e exportação de saída. | Checklist assinado pelo responsável, restauração demonstrada, suporte e desativação testados. Publicação é decisão separada. |

## Decisões que mudam a sequência

Se o painel externo só fornecer capturas, antecipar a prova de I2 para depois de I1. Se o piloto exigir equipe desde o início, trazer D2 e S3 para antes dele. Até conhecer a política financeira, preservar a base de venda confirmada. Sem autorização para terceiros, seguir com CSV, XLSX, registro manual e cálculos locais.

## OCR de leads em demonstração

Demonstração de importação de leads por print com OCR local em português. Use nome e telefone brasileiro com DDD por linha. Confira e corrija os dados antes da confirmação. Validado no Chrome com dois contatos fictícios, sem API externa. Layouts complexos e fotos reais ainda exigem avaliação.

## Colar dados da planilha

Importação por colagem de células em Importação inteligente. Com títulos, o CRM usa o mapeamento da planilha. Sem títulos, sugere nome, telefone e e-mail. Confira as colunas antes de confirmar. Teste em Chrome com banco em memória validou dois cadastros, exclusão de duplicado do lote e leitura sem cabeçalho.

Corrigida a colagem com primeira linha incompleta. Células ausentes ficam vazias para revisão. Cobertura em pastedSheet.test.ts e paste.spec.ts.

## Revisão de origens e certificadoras

Na revisão de leads, linhas de origem reconhecidas ficam fora do cadastro e podem preencher Origem. O catálogo distingue colunas de curso, certificadora e valor. Linhas ambíguas exigem inclusão manual. A análise usa regras locais e pode errar em layouts desconhecidos. Validação com dados fictícios em reading.test.ts e reading.spec.ts. Passaram 48 testes unitários e 10 cenários no Chrome.

A importação separa o botão Abrir do número de WhatsApp e identifica erros do telefone e do WhatsApp separadamente. Teste de regressão em business.test.ts.

## Encarte Nossos Cursos
OCR por regiões do encarte completo em quatro colunas. A quarta coluna superior continua a SEI. Tipo, certificadora e horas são opcionais e editáveis. A identificação usa nome, tipo e certificadora. Ofertas antigas sem esses dados continuam separadas. O teste com CATALOG_IMAGE em banco temporário leu 66 técnicos e 33 sequenciais. Outros desenhos usam o leitor de listas.

## Reserva por lead, curso e preço
Em Reservas e matrículas, clique em **Gerar reserva de matrícula**, escolha o lead e o curso, confira o preço combinado e clique em **Gerar reserva**. Copie o link antes de fechar ou abra **Testar formulário**. Na demonstração, o link só funciona neste computador, por 72 horas e uma única vez. Use dados fictícios. O aluno vê a organização, o curso e o preço. A resposta fica pendente de conferência e não cria uma venda.

## Formulário de inscrição
O formulário local pede nome completo, CPF, RG, órgão emissor, nascimento, estado civil, filiação opcional, cidade e UF de nascimento, e-mail, telefone, endereço, CEP e autorização. O curso vem da reserva. O formato do CPF e do CEP é conferido sem consulta externa. Use apenas dados fictícios. A resposta é salva no banco local e fica em **Ver dados da inscrição**. A prévia /reserva#previa tem envio desativado.
