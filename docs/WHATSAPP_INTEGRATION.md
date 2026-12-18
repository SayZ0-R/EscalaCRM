# WhatsApp Business · plano de integração autorizada

Revisão documental em 17/12/2026. Não houve conexão a número real, publicação de callback, captura de sessão ou envio.

## Recomendação para o consultor

Manter o celular e o fluxo manual. Validar a coexistência num número de homologação e usar WhatsApp Web como opção de computador no ensaio. Se o aplicativo nativo do Windows for indispensável, deixar a sincronização em espera até existir compatibilidade comprovada. A rotina precisa continuar mesmo com informação parcial.

## Hoje

- `src/Leads.tsx` monta um link de conversa e pode incluir um texto. O envio é decisão do usuário no WhatsApp. `src/Activity.tsx` registra texto digitado ou colado, indicando quem falou. O instante salvo é o do cadastro. Ainda falta interpretar uma transcrição com data original e vários interlocutores.
- `server/api.ts` e `server/webhook.ts` têm um receptor opcional de texto para SQLite, condicionado às variáveis de configuração. Verificam desafio, assinatura do corpo bruto e número receptor, associam ao número de um lead ativo e evitam repetir o ID da mensagem. Desconhecidos, arquivados e conteúdos sem texto são ignorados. Não há recepção remota por organização.
- Os testes de integração são sintéticos. Não há sincronização oficial completa, mídia, importação de histórico, eventos de saída do aplicativo ou envio via Cloud API. O [guia técnico existente](INTEGRACOES.md) registra a configuração do protótipo.

## O que a Meta documenta

| Tema | Consequência para o Escala |
| --- | --- |
| Elegibilidade | A [documentação de coexistência](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users) exige aplicativo Business compatível, na revisão consultada a partir de 2.24.17, número elegível, implementador Solution Partner ou Tech Provider, Cloud API, webhook e Embedded Signup com registro da sessão. Avaliar parceiro habilitado ou qualificação própria. Conferir país, conta e número antes da adesão. |
| Inscrição | Planejar [Embedded Signup v4](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/version-4) e verificar versão vigente antes do piloto. A configuração de um webhook isolado não realiza o processo de coexistência. |
| Computador | A [seção de dispositivos vinculados](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users#linked-devices) descreve até quatro dispositivos e desvinculação na adesão. É preciso vincular novamente os compatíveis. WhatsApp Web é uma opção suportada. Windows nativo e WearOS estão excluídos. Pode haver mensagens sem evento ou com texto substituto. |
| Conversas anteriores | Com autorização, a [sincronização da Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users) pode disponibilizar até 180 dias de conversas individuais em lotes assíncronos. Não presumir grupos, histórico completo ou todos os arquivos. IDs de mídia recente têm tratamento separado, com janela indicada de 14 dias. |
| Identidade | No [fluxo oficial](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users), certos eventos podem ter identificador de usuário restrito ao negócio e omitir o telefone. Não inferir identidade pelo nome. |
| Envio | A janela de atendimento de 24 horas da Cloud API segue regras próprias. O uso do aplicativo não a abre ou estende. Conferir política, modelo de mensagem aplicável e [preços da plataforma](https://whatsappbusiness.com/products/platform-pricing/) antes de habilitar envio. |

## Fluxo de implementação proposto

1. **W1 · ensaio de viabilidade.** Obter autorização do titular, escolher caminho de integração, conferir elegibilidade, impacto nos dispositivos, permissões, custo e saída. Começar com dados fictícios. Não mexer no número corporativo durante a prova. Documentar o que acontece no celular e no navegador.
2. **W2 · entrada confiável.** Usar endpoint HTTPS dedicado, segredo rotacionável, validação de desafio e assinatura com corpo original, escopo do canal, registro idempotente e fila durável. Rejeitar canal inválido. Nunca expor o servidor local inteiro. Seguir a [referência de webhooks da Meta](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/).
3. **Identificar e reconciliar.** Processar `messages`, `smb_message_echoes` para saídas suportadas, `smb_app_state_sync` para contatos autorizados e `history` quando concedido. Separar edição, revogação, status e mensagem. Deduplicar por empresa, canal, ID e tipo de alteração. Usar ID externo e número normalizado quando disponível. Casos incertos ficam restritos para revisão. A conversa não cria venda ou permissão de contato.
4. **Mostrar contexto.** Guardar direção, origem, instante original e de ingestão, sinalizando hora ausente e lacunas. Reconciliar histórico com registros manuais sem apagar notas. Respeitar recusa, retenção e acesso. Solicitar histórico apenas no fluxo permitido, com controle para não repetir solicitação. Não gerar lembretes a partir de mensagens antigas sem revisão.
5. **Qualificar sob demanda.** Oferecer identificação de produto, negociação, objeção, intenção, retorno e solicitação de pagamento com evidência. Sem acesso ao histórico, manter colagem autorizada e análise manual. Proibir captura de cookies, credenciais, telas ou sessões em segundo plano.
6. **W3 · saída e mídia opcionais.** Só após homologar entrada e política. Restringir tipos e tamanho de arquivo, armazenar privadamente. Validar destinatário, finalidade, permissão, janela, conteúdo, custo e confirmação. Diferenciar aceitação, envio, entrega e leitura quando disponibilizados. A repetição de evento não pode reenviar.

## Critério de decisão

Comparar mensagens sintéticas no celular, Web, webhook e CRM para entrada, saída, histórico concedido e recusado, identidade sem telefone, evento duplicado, fora de ordem, assinatura errada, canal inválido, interrupção e revogação. Registrar conjunto esperado e lacunas por dispositivo. Exigir associação correta e ausência de duplicação e vazamento nos casos controlados. Se a rotina do consultor ficar comprometida ou a conta for inelegível, conservar o fluxo manual e documentar a limitação.
