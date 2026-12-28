# Meu Assessor Financeiro

Aplicação web para organização financeira pessoal e de atividades, com painel responsivo e futura integração com WhatsApp Business.

## Estado do projeto
- Estrutura inicial do aplicativo criada.
- Identidade visual aprovada: retrô contemporâneo, com creme, oliva, terracota, vinho e caramelo.
- PostgreSQL provisionado no Railway; a conexão será configurada por variável de ambiente.
- Ainda não é um sistema pronto para uso financeiro real. Autenticação, persistência, integrações e testes precisam ser implementados antes de produção.

## Rodar localmente
1. Instale Node.js 20 ou superior.
2. Execute `npm install`.
3. Copie `.env.example` para `.env.local` e configure as variáveis.
4. Execute `npm run dev`.
5. Abra http://localhost:3000.

## Áreas planejadas
- Visão geral: Geral, Estúdio, Caminhão e Pessoal.
- Contas a pagar e baixa com origem do dinheiro.
- Movimentações e divisão de pagamentos.
- Relatórios e fechamentos.
- Integração WhatsApp Business Platform após validação de elegibilidade do número.

Nunca envie senhas, tokens ou URLs privadas de banco para o repositório.
