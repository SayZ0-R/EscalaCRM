# Integrações opcionais

Em uma instalação nova, copie .env.example para .env somente se ainda não houver .env. Preencha apenas os grupos necessários e reinicie a aplicação. A página Integrações informa se as variáveis estão presentes. A disponibilidade real depende do provedor.

## Supabase

1. Em um projeto de homologação, execute [supabase.sql](supabase.sql) no editor SQL e crie uma conta de teste com e-mail e senha em Authentication.
2. Configure SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY com prefixo sb_publishable_ e SUPABASE_SECRET_KEY somente no servidor. Consulte a [documentação de chaves](https://supabase.com/docs/guides/getting-started/api-keys).
3. Reinicie e entre com a conta. Verifique uma segunda conta em outro perfil do navegador. Confirme que os dados não aparecem entre contas. A API valida a sessão com [getUser](https://supabase.com/docs/reference/javascript/auth-getuser).
4. O modo remoto substitui o armazenamento usado pela sessão. Não há cópia automática entre SQLite e Supabase. Remover as três configurações e reiniciar reabre a base local anterior.

A tabela usa RLS sem acesso direto para usuários anônimos e autenticados. A chave de servidor tem privilégios elevados e deve permanecer fora do navegador e do repositório. O campo de organização é um rótulo de perfil. Compartilhamento entre colaboradores e Supabase Storage são entregas futuras.

## OpenAI

Defina OPENAI_API_KEY e OPENAI_MODEL. Escolha um modelo habilitado na conta que aceite a API Responses, [saídas estruturadas](https://developers.openai.com/api/docs/guides/structured-outputs) e, para capturas de tela, [entrada de imagens](https://developers.openai.com/api/docs/guides/images-vision). A integração utiliza store=false e valida o resultado com Zod.

- Em **Importação inteligente**, arraste um arquivo ou cole uma imagem com Ctrl+V. Confirme o envio ao provedor e revise os campos extraídos. O CRM não registra a imagem original no banco.
- Em **Conversas**, registre o texto e solicite a análise. O modelo recebe curso, observações, objeção e até 60 mensagens, limitadas a 2.000 caracteres cada. As evidências precisam estar nas mensagens do cliente. Sem citação verificável, a pontuação fica vazia. A análise tem cache por conteúdo e modelo. Pontuação e temperatura só mudam no cadastro após revisão e aplicação.
- Em **Assistente IA**, as perguntas usam consultas locais por padrão. Exemplos incluem “Buscar Ana”, “Quanto falta para a próxima faixa?”, “Simular venda de 810” e “Quais são os próximos retornos?”. A opção de interpretação externa envia somente a pergunta do usuário junto às instruções de classificação. A aplicação seleciona uma consulta permitida e realiza os cálculos no servidor. Nenhum comando SQL gerado pelo modelo é aceito.

A interface mostra tokens de entrada e saída das operações registradas. Não calcula o preço. Antes de enviar dados de clientes, confirme a autorização para compartilhar as informações e revise o conteúdo. Chamadas externas podem consumir créditos.

## WhatsApp Business

O botão WhatsApp usa um link de conversa com texto opcional. A decisão de enviar permanece com o usuário. O registro manual de conversas não envia mensagens.

O webhook opcional recebe textos novos de números associados a leads ativos no modo SQLite. Configure WHATSAPP_VERIFY_TOKEN, WHATSAPP_APP_SECRET e WHATSAPP_PHONE_NUMBER_ID. O endpoint é `/api/whatsapp`. A Meta precisa alcançar um endereço HTTPS válido. Publique somente essa rota por um proxy configurado para encaminhar o corpo original e os cabeçalhos. Não exponha a interface nem as demais rotas da aplicação.

Na configuração do aplicativo da Meta, cadastre o callback, o token de verificação e a assinatura de eventos de mensagens. O servidor confere o desafio, a assinatura X-Hub-Signature-256, o identificador do número e duplicações pelo identificador da mensagem. Consulte o [guia de webhooks da Meta](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/).

A integração não lê o histórico do aplicativo no computador, não captura conversas privadas e não envia mensagens automaticamente. Eventos de números desconhecidos, leads arquivados e mensagens sem texto são ignorados. O webhook fica desativado no modo Supabase até existir um vínculo seguro entre número e organização.
