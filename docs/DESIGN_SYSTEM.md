# Interface do Escala CRM

O objetivo é ler os números com precisão e encontrar o próximo passo sem redigitar dados. Manter a identidade existente. Referências de qualidade do briefing incluem Linear, Attio, Stripe, Vercel, Notion e Raycast. Priorizar clareza, hierarquia e consistência.

## Base observada

A fonte de verdade é [src/style.css](../src/style.css). Ver também [componentes](../src/core.tsx), [navegação](../src/Shell.tsx), [painel](painel.png) e [celular](celular.png). As capturas representam dados fictícios de teste.

| Elemento | Escuro | Claro |
| --- | --- | --- |
| Fundo e painel | #0b0c0f e #141519 | #f6f7fa e #ffffff |
| Texto e secundário | #f5f6f9 e #a0a5b2 | #161a23 e #525b6e |
| Borda e azul de texto | #282a31 e #6ea6ff | #e0e4ec e #195ec9 |
| Êxito, atenção e erro | #43ce97, #f4b755 e #fa8187 | #077c51, #97600b e #c33a43 |

- Inter variável, base 14 px, altura de linha 1,5 e algarismos tabulares. Ícones Lucide com nome acessível. Acento azul #3982f8. Preservar foco visível, contraste e texto além da cor.
- Barra lateral de 234 px com modo compacto. Menu em gaveta próximo a 950 px e ajustes móveis até 720 px. Respeitar movimento reduzido. Evitar emojis, neon, gradientes e cards decorativos.
- Usar os padrões atuais de página, painel, campo, diálogo Radix, ficha lateral, confirmação, tabela, indicador, aviso e estado vazio. Um título claro e uma ação principal por contexto. Não introduzir outro conjunto visual para uma única funcionalidade.

## Decisões para as próximas telas

| Área | Observação visual ou de código | Próxima melhoria e verificação |
| --- | --- | --- |
| Visão geral | Quatro indicadores, gráfico, meta e listas legíveis nos tamanhos avaliados. Meta usa o mês atual mesmo navegando por outro período | Rotular períodos independentes e permitir abrir os registros de origem. Não misturar projetado e realizado nem desenhar tendência sem base. |
| Importação | Prévia larga, origem exige rolagem no desktop. Seleção visual de registros que serão descartados | Fixar estado, identificação e ação de correção. Exibir “1 será importado, 1 duplicado, 1 inválido”. Filtrar pendências e impedir confirmar zero válidos. No celular usar detalhe por linha. |
| Ficha e vendas | Atalhos próximos da ficha permitem reaproveitar dados | Manter produto e oferta ao abrir venda, deixar totais e recebimento explícitos. Exibir restrição de contato antes do botão. Preservar dados digitados em caso de conflito. |
| Funil | Cerca de três colunas e meia visíveis a 1366 px. Há seletor além do arraste | Indicar rolagem, atalhos por etapa e modo de lista no celular. Foco deve permanecer no item movido. Exibir objeção e próxima ação sem poluição. |
| Oportunidades | Botão de WhatsApp pode aparecer para desinteresse | Suprimir ação proibida, exibir justificativa e origem do retorno, diferenciar recomendação de fato. |
| Agenda | Lista por dia e status | Concentrar vencidos, hoje e próximos. Permitir concluir e reagendar sem reabrir ficha. Distinguir lembrete interno de solicitação do cliente. |
| Assistente e integrações | Consulta pode interpretar unidades incorretas. Configuração por variáveis não verifica disponibilidade | Mostrar a interpretação, dados de origem e opção de corrigir. Distinguir configurado, validado e falha. Nunca exibir chave. |

### Contratos de interação propostos

- Ctrl+K ou busca visível abre cliente, venda ou ação. Enter seleciona, Escape fecha, foco volta ao acionador. Atalho não interfere em formulário aberto. Toda ação por arraste tem alternativa por teclado e toque.
- Datas em português e valores em BRL, com fuso comercial explícito para horários. Medidas alinhadas e status por texto. Em gráficos, período, unidade, legenda e resumo textual. Listas extensas admitem busca, paginação e seleção com escopo visível.
- Ao carregar, indicar a operação e impedir duplo envio. Sem dados, explicar como começar. Sem resultado, oferecer limpar filtros. Em erro manter o rascunho e orientar a correção. Ações destrutivas identificam pessoa, consequência e possibilidade de recuperação.
- Conferir temas, zoom, teclado, leitor de tela, nomes longos, valores altos, telas de 390 e 1366 px, estados vazio, carregando, sem permissão, indisponível e preenchido. Verificar ausência de rolagem horizontal da página inteira. Garantir que a rolagem intencional fique no quadro ou tabela.

A revisão atual cobriu Chrome e dimensões simuladas. Contraste completo, tecnologias assistivas, toque em aparelhos reais e validação com consultores permanecem pendentes.
