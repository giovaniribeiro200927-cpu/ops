# Relatório de entrega

## Fase 1

- index.html, src/main.tsx e src/style.css implementam página pública, demonstração pesquisável com dados do catálogo, tema claro/escuro, navegação responsiva, cadastro, login, onboarding opcional, edição do perfil, exportação e exclusão.
- server.js, google.js, 001.sql e .env.example implementam API, autenticação, cookies HttpOnly, scrypt, tokens temporários armazenados como hashes, conferência de origem, limite de chamadas e autorização por proprietário. A escolha de SQLite permite iniciar sem serviços pagos. Não há RLS nativa ou Supabase nesta versão.
- Testes em tests/main.js cobrem permissões, isolamento, verificação, recuperação, revogação e cadastro no Chromium. SMTP real e Google precisam de credenciais e ensaio externo. O cadastro funciona sem verificação para usuários comuns.
- Próxima etapa de infraestrutura prevista no roadmap inclui PostgreSQL, RLS, revisão de proteção de adolescentes e testes de acessibilidade e carga. Não há certificação de conformidade ou medição Lighthouse.

## Fase 2

- src/match.ts calcula a nota. Idade, escolaridade, competências obrigatórias e vencimento podem bloquear recomendações. Documentos exigem conferência. Sem critérios explícitos a elegibilidade fica indeterminada. Escolaridade usa correspondência textual, sem equivalência entre níveis. Pesos em ordem são competências 30, interesses 20, escolaridade 15, local/modalidade 15, objetivos 10 e disponibilidade 10. Critérios ausentes na oferta saem do denominador. A pontuação não estima aprovação.
- src/main.tsx inclui painel de atividade, tarefas e indicadores pessoais, pesquisa, filtros, dez sugestões quando disponíveis, comparação, compartilhamento, favoritos, checklist, histórico, Kanban e curadoria. O servidor valida entradas e importa lotes em transação. Busca e paginação são locais, adequadas ao catálogo inicial. Antes de ampliar, migrar filtros e paginação para a API e indexar o texto.
- catalog.json contém 32 cursos de tecnologia da listagem https://www.cursoemvideo.com/cursos/ . As páginas individuais responderam com marcação de cursos na data registrada pelo ambiente. Títulos e URLs vêm da fonte. Área, modalidade e descrições resumidas são curadoria local. A checagem de página não atesta matrícula aberta, certificado gratuito ou satisfação de pré-requisitos. Não foram inferidos requisitos, datas ou remuneração. A cobertura concentrada reduz a variedade de recomendações e gera empates. Meta de 300 a 500 ofertas ainda pendente.
- Testes de elegibilidade, importação, duplicidade e jornada com persistência após recarga em Chromium. A suíte detectou a etapa numérica convertida em texto no histórico. A migração passou a usar inteiro e a consulta converte explicitamente. Build, lint, typecheck e testes locais executados. O Vite avisa que ignora diretivas use client de Lucide neste bundle cliente.
- Próximos passos incluem ampliar fontes brasileiras, edição e revisão por moderadores, normalização de requisitos, metas, anexos privados, lembretes, calendário e evolução das fases 3 a 5. Não há automação de coleta, assistente de IA ou módulos comerciais ativos.
