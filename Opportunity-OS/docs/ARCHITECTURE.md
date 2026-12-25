Workspace sem código, manifesto ou histórico Git disponível. React e TypeScript com Vite, API Node 24 e SQLite local para execução sem credenciais. Um processo serve a mesma origem e aplica autorização por sessão. SQLite exige disco persistente e um escritor. Antes de replicar, migrar para PostgreSQL com RLS.
 
## Modelo MVP
users 1:N sessions e tokens de uso único. Perfil em JSON 1:1 na conta. opportunities com URL única e requisitos estruturados. tracking associa conta e oportunidade por chave composta, com favorito, etapa, checklist, prazo e notas. history registra transições. auditoria de publicação por operador. Exclusão em cascata para registros pessoais. Ranking derivado sob demanda. Entidades do grafo e documentos ficam para migrações futuras.
