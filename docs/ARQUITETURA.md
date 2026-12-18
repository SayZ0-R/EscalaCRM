# Arquitetura e API

## Organização

- `src/` usa React, TypeScript estrito, Vite, React Router, TanStack Query, React Hook Form, Radix Dialog, Tailwind CSS, Inter, Lucide e Recharts. A interface usa componentes próprios em core.tsx. Preferências de aparência, barra lateral e colunas ficam no navegador.
- `shared/` reúne validação Zod, tipos, funções de datas, cálculos financeiros e regras de prévia de importação. A validação é repetida no servidor.
- `server/` usa Fastify e TypeScript. main.ts inicia o processo. api.ts resolve a sessão, valida o envelope e trata falhas. actions.ts aplica os comandos. store.ts concentra persistência, intelligence.ts integra o modelo e webhook.ts trata eventos da Meta.
- `tests/` contém testes Vitest, React Testing Library, integração da API e Playwright. Os provedores remotos são simulados.

## Persistência

O estado inclui perfil, leads, etapas, vendas, compromissos, metas, versões das faixas, pagamentos de comissão, histórico de importações, eventos, mensagens, análises, uso de tokens e anexos. Cada espaço tem uma versão inteira. O servidor lê uma cópia isolada e aplica o comando. Uma atualização condicional por identificador e versão publica todas as mudanças de uma vez. Em conflito, a API retorna HTTP 409 e a interface atualiza os dados. Um formulário antigo deve ser reaberto.

O SQLite usa WAL e uma linha local. O Supabase armazena um JSONB por usuário identificado pelo token validado. A API usa a chave de servidor e restringe leituras e escritas pelo identificador obtido na autenticação. A tabela não concede acesso direto ao cliente. Essa estrutura foi escolhida para o primeiro espaço individual. Cada leitura e escrita transfere o estado inteiro, inclusive os anexos. O limite é de 25 MiB por espaço. Evite uso em grande escala antes da migração relacional.

## Rotas

As chamadas da interface usam o cabeçalho `X-Escala: 1`, a mesma origem local e, no modo Supabase, um token de acesso Bearer. O navegador nunca recebe a chave secreta do servidor.

| Método e caminho | Finalidade |
| --- | --- |
| GET /api/config | Capacidades configuradas, endereço e chave pública do Supabase |
| GET /api/workspace | Estado e versão do espaço corrente |
| POST /api/commands | Comando validado com os campos version e command |
| POST /api/assistant | Consulta local de leitura pelo campo question |
| POST /api/ai | Versão e exatamente um dos campos question, lead ou image |
| GET /api/whatsapp | Desafio de inscrição da Meta, se configurado |
| POST /api/whatsapp | Corpo original assinado pela Meta, se configurado |

Os comandos possíveis estão na união discriminada em shared/model.ts. A interface não pode enviar um novo estado completo à API. A resposta de erro contém uma mensagem em error. Códigos relevantes incluem 400 para validação, 401 para sessão inválida, 403 para acesso recusado, 409 para concorrência e 413 para tamanho excessivo.

## Importação

Papa Parse lê CSV em UTF-8, com alternativa Windows-1252. read-excel-file lê XLSX no navegador. Os dados são normalizados e validados na prévia e novamente no comando de importação. A exportação CSV neutraliza fórmulas e usa ponto e vírgula. O escritor XLSX usa células de texto. O pacote write-excel-file foi fixado em 4.1.1 após auditoria e teste de reabertura da planilha no Chrome.
