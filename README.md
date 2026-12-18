# Escala CRM

CRM em português para vendas de cursos. O primeiro acesso abre um espaço vazio. Cadastre um lead ou importe uma planilha para iniciar o funil.

## Executar no Windows

Use Node.js 24 ou superior, com npm. A versão validada foi Node 26.14.0 no Windows. Abra o PowerShell na pasta do projeto.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Abra [o CRM local](http://127.0.0.1:4310). Nas próximas execuções basta usar `npm.cmd start` se o código não mudou. Use Ctrl+C para encerrar o processo no terminal.

Para desenvolvimento, rode `npm.cmd run dev` e abra [a interface Vite](http://127.0.0.1:5173). O proxy encaminha a API para a porta do servidor. Encerre o processo de produção antes de iniciar o desenvolvimento na mesma porta.

## Primeiro uso

1. Defina seu nome e organização em **Configurações**. O tema escuro é o padrão.
2. Abra **Leads → Novo lead** ou **Importação inteligente**. Há uma [planilha CSV de exemplo](docs/exemplo.csv) com dados fictícios. A importação é sempre manual e exige confirmação.
3. Abra a ficha para anotar a conversa, agendar um retorno, anexar um documento ou registrar uma venda. Ctrl+K busca contatos e páginas.
4. Em **Metas**, escolha o mês e cadastre os objetivos. Em **Comissões**, simule a próxima venda e confira a mudança de faixa.
5. A instituição recebe os pagamentos. Em **Vendas**, registre o aluno, o curso, o preço, o desconto, as condições e a situação. A comissão recebida pelo vendedor continua separada.
6. Em **Cursos**, envie uma foto, um print ou uma lista. Confira cada nome e preço antes de confirmar. Na ficha de um lead, use **Gerar proposta comercial** para baixar o PNG.
7. Na ficha, use **Gerar cadastro reserva**. O link de teste funciona só no computador do CRM. Em **Reservas e matrículas**, confira a resposta antes de criar a matrícula interna. Use apenas dados fictícios. Veja o [fluxo do vendedor](docs/VENDEDOR.md).

## Dados

Por padrão, o servidor escuta somente em 127.0.0.1 e grava em `data/escala.sqlite`. O espaço local é individual e sem senha. O comando Sair encerra a apresentação da sessão na aba. Quem usa o computador pode reabrir o espaço. Não exponha o servidor local à internet.

Depois de abrir o espaço, execute `npm.cmd run backup` para criar e verificar uma cópia em `data/backups`. Proteja o banco, os anexos, as exportações e os backups, pois contêm dados de clientes. Consulte [operação e restauração](docs/OPERACAO.md).

As integrações são opcionais. O [guia de integrações](docs/INTEGRACOES.md) descreve Supabase, OpenAI e WhatsApp Business.

## Desenvolvimento

- [Estado atual e verificações](PROGRESS.md)
- [Plano de evolução](ROADMAP.md)
- [Regras de negócio](docs/REGRAS.md)
- [Arquitetura e API](docs/ARQUITETURA.md)
- [Guia de manutenção](AGENTS.md)
