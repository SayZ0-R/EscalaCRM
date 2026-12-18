# Escala CRM · rotina do vendedor

Esta atualização substitui o planejamento anterior de caixa do aluno. O consultor registra quem comprou, qual curso, valor final, desconto, condições, data e situação da venda. A instituição cuida de cobrar e receber. O vendedor acompanha faturamento, metas e as próprias comissões. Vendas confirmadas contam pelo valor final do mês. Os pagamentos de comissão ao consultor seguem independentes.

## Como testar no computador

1. Cadastre nome do consultor e instituição em Configurações. Use apenas exemplos fictícios no ambiente local.
2. Em **Cursos**, anexe, arraste ou cole no campo de mensagem um print ou foto de até 8 MB. Pode também enviar uma lista em texto, com uma linha por curso, como “Enfermagem R$ 900,00”. O assistente lê o texto com Tesseract em português no navegador. Confira os campos, remova títulos e confirme até 250 linhas por vez. Nomes equivalentes após normalização atualizam preços. Um preço em branco preserva o anterior. Não há remoção automática de cursos ausentes.
3. Em **Leads**, abra a ficha e escolha **Gerar proposta comercial**. Selecione o curso, revise o preço de tabela, informe desconto em percentual ou reais, ou digite o valor negociado diretamente. Informe as parcelas. Gerar imagem salva os dados da proposta, atualiza interesse e preço na ficha e cria o PNG de 1080 × 1350 para baixar. Em divisões inexatas os centavos restantes ficam na primeira parcela. O envio é manual.
4. Em Reservas e matrículas, clique em **Gerar reserva de matrícula**, escolha o lead e o curso, confira o preço combinado e clique em **Gerar reserva**. Copie o link antes de fechar ou abra **Testar formulário**. Na demonstração, o link só funciona neste computador, por 72 horas e uma única vez. Use dados fictícios. O aluno vê a organização, o curso e o preço. A resposta fica pendente de conferência e não cria uma venda. Também é possível começar pela ficha em **Gerar cadastro reserva**. Reemitir para o mesmo lead e curso invalida convites pendentes anteriores. O formulário local pede nome completo, CPF, RG, órgão emissor, nascimento, estado civil, filiação opcional, cidade e UF de nascimento, e-mail, telefone, endereço, CEP e autorização. O curso vem da reserva. O formato do CPF e do CEP é conferido sem consulta externa. Use apenas dados fictícios. A resposta é salva no banco local e fica em **Ver dados da inscrição**. A prévia /reserva#previa tem envio desativado.
5. Em **Reservas e matrículas**, atualize a lista ou aguarde a consulta periódica. Compare os dados recebidos com a ficha, observe divergências e confira a identidade antes de confirmar **Criar matrícula**. A resposta original fica vinculada à matrícula, sem sobrescrever a ficha. A confirmação registra a data, o aluno e o curso no CRM. Uma segunda matrícula do mesmo curso para o mesmo lead é bloqueada. Não há integração acadêmica externa.
6. Confirme a venda em ação separada quando ela ocorrer. A ficha reaproveita as condições da proposta compatível. Matrícula e proposta não geram faturamento automaticamente. Confira o preço, condições e situação antes de salvar. A API recusa lançamentos de recebimento do aluno. Dados legados permanecem no histórico.

[Exemplo de catálogo](catalogo.png) · [Proposta PNG](proposta.png) · [Formulário do aluno](aluno.png)

## Dados e limites de uso

O banco SQLite individual em `data/escala.sqlite` continua em uso. As novas coleções são opcionais, sem conversão da base antiga. O código do convite é aleatório de 256 bits e fica no fragmento do link. O banco guarda somente seu resumo SHA-256. O formulário consulta via POST /api/reserva com o código e recebe apenas curso, organização e preço quando informado. O envio com os dados do aluno revalida o código, validade, restrições e uso prévio e grava com controle de versão. A resposta de sucesso não devolve o espaço comercial. A demonstração está desativada no adaptador remoto.

A página do aluno funciona **somente no computador que executa o servidor**. Um endereço 127.0.0.1 aberto no telefone aponta para o próprio telefone. O CRM local não tem autenticação própria e não deve ser exposto por túnel ou redirecionamento de porta. Usar exemplos fictícios. As cópias de segurança incluem respostas em claro. Seguir [operação e restauração](OPERACAO.md).

Para links reais, separar o formulário em domínio HTTPS com acesso somente ao convite, autenticar o painel do consultor, impedir acesso direto ao espaço, limitar tentativas, registrar revogação, testar isolamento e definir campos, finalidade e retenção com a instituição. Validar o link em aparelho e rede externos de homologação. Se houver sistema acadêmico, usar apenas o mecanismo autorizado do fornecedor e reconciliar seu protocolo antes de afirmar que o aluno foi matriculado na instituição.

## Próxima fase · acessos por organização

Proposta ainda sem ativação. Recomenda-se PostgreSQL com autenticação, políticas por organização, dados relacionais e verificação de permissão no servidor. O adaptador atual do Supabase guarda um espaço separado por usuário. Habilitá-lo sozinho não cria uma equipe.

| Perfil | Pode fazer | Limite sugerido |
| --- | --- | --- |
| Vendedor | Consultar os leads atribuídos, criar propostas, reservas, matrículas, registrar vendas e acompanhar metas e comissões próprias | Sem acesso às carteiras alheias |
| Gerente | Consultar faturamento consolidado da equipe por período, origem e curso e gerenciar a distribuição | Sem acesso irrestrito a documentos ou conversas privadas |
| Marketing | Cadastrar ou importar leads, identificar origem, verificar duplicidade e distribuir ou redistribuir aos vendedores autorizados | Sem acesso às comissões, documentos de alunos ou registros de caixa |
| Administrador | Gerir membros, perfis, catálogo e integrações da própria organização | Sem acesso a outras organizações |

Registrar o autor do cadastro, origem, responsável atual e histórico de transferências com data e motivo. Vincular proposta, convite, resposta e matrícula ao lead e à organização. Guardar o vendedor da venda no fechamento. Redistribuição de lead não altera autoria ou comissões passadas. Exigir transação para a atribuição e evitar distribuição simultânea. Não incluir rankings, vigilância ou controle de produtividade.

Validar com duas organizações, dois vendedores, um gerente e um membro de marketing. Conferir que o gerente soma apenas vendas confirmadas no escopo autorizado e que transferir o lead remove o acesso anterior. Repetir pelas APIs, arquivos, exportações, links e caches. Antes da migração realizar backup, ensaio de restauração e reconciliação de IDs, históricos, saldos e comissões.
