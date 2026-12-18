# Operação e validação

## Instalação e execução

O projeto usa Node.js com node:sqlite. Os comandos abaixo usam o executável npm.cmd do Windows para evitar dependência da política de execução de scripts do PowerShell.

| Comando | Resultado |
| --- | --- |
| `npm.cmd ci` | Instala as versões do lockfile em uma cópia limpa |
| `npm.cmd run dev` | Inicia a API na porta 4310 e o Vite em 5173 |
| `npm.cmd run build` | Checa tipos e gera dist/web, dist/shared e dist/server |
| `npm.cmd start` | Serve API e interface compilada na mesma porta |
| `npm.cmd run backup` | Gera e verifica uma cópia do SQLite em data/backups |
| `npm.cmd run format` | Formata o código com Prettier |
| `npm.cmd run lint` | Verifica o código com ESLint |
| `npm.cmd test` | Executa Vitest e os testes de componentes |
| `npm.cmd run test:e2e` | Testa o build em Chrome headless com Playwright |
| `npm.cmd audit` | Consulta alertas conhecidos para as versões instaladas |

A aplicação abre em [127.0.0.1 na porta 4310](http://127.0.0.1:4310). O servidor lê .env na inicialização. Se alterar PORT, reinicie tanto o Vite quanto a API. Uma falha EADDRINUSE indica uma porta ocupada. Evite abrir duas cópias simultâneas do servidor.

## Cópia de segurança

1. Abra o CRM local uma vez para criar o espaço. Execute `npm.cmd run backup`. A cópia usa VACUUM INTO e passa por integrity_check.
2. Guarde o arquivo .sqlite em um local com acesso controlado, de preferência também fora do computador. As cópias incluem documentos e mensagens em claro. O comando não apaga cópias antigas.
3. Para recuperar, pare o servidor e copie o arquivo escolhido para um novo caminho, por exemplo `data/recuperado.sqlite`. Preserve o banco original.
4. Defina `DATABASE_PATH=data/recuperado.sqlite` em .env e execute `npm.cmd start`. Confira os clientes, as vendas e os totais antes de adotar a cópia. Para voltar ao banco anterior, restaure a configuração anterior e reinicie.

O backup local não copia dados do Supabase. O modo remoto usa a política de backups do projeto configurado.

## Limites atuais

- Até 4 MB por arquivo de importação, 2.000 registros por lote e 100 colunas. Divida arquivos maiores antes de importar.
- Até 2 MB por anexo na ficha, em PDF, PNG, JPEG ou WEBP. Os comprovantes ficam vinculados ao cliente. Registre a referência da venda nas observações.
- Limite de 6.500.000 bytes por solicitação. O estado de cada espaço tem limite de 25 MiB. A codificação de anexos aumenta o espaço consumido.
- A aplicação não inclui senha local, sincronização de organizações, envio automático de mensagens ou notificações com o navegador fechado.

## Testes e revisão visual

Gere o build antes de rodar Playwright. O teste inicia o build local na porta 4323, com banco em memória e credenciais externas desativadas. Outra instância do Vite, na porta 4324, encaminha requisições ao mesmo banco de teste. O padrão exige Google Chrome instalado. Para usar outro canal compatível do Playwright, defina PW_CHANNEL. O teste de backup cria seu próprio banco temporário. Não use dados de clientes como amostras.

A suíte de interface captura o painel sem dados, a simulação, o painel preenchido, a página de leads no tema claro e o layout móvel em test-results/. A pasta é recriada nos testes. As [capturas do painel](painel.png) e [da versão móvel](celular.png) nesta pasta mostram dados fictícios dos testes.
