# Opportunity OS

MVP local em português para descobrir, avaliar e acompanhar oportunidades. Entrega das fases 1 e 2. Consulte [requisitos](docs/PRD.md), [arquitetura](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md) e [relatório](docs/ENTREGA.md).

## Instalação

Requer Node.js 24.22 ou compatível da série 24 com node:sqlite, npm e disco gravável. Execute na raiz, em um terminal Bash.

```sh
npm ci
cp .env.example .env
npm run build
npm start
```

Abra http://localhost:3000 usando o endereço exato de ORIGIN, sem barra final na configuração. Recompile após editar o cliente e reinicie após mudar o servidor ou ambiente. A API Express e a pasta dist usam a mesma origem. Rodar apenas o Vite não disponibiliza a API.

## Banco e manutenção

Na inicialização o servidor aplica 001.sql de forma idempotente, define user_version 1 e adiciona as URLs inéditas de catalog.json. Não sobrescreve ofertas existentes. DB define o caminho do arquivo fora de dist. Para backup, interrompa o servidor e copie o arquivo para armazenamento protegido. Teste a restauração numa cópia apontando DB para ela. Não compartilhe o arquivo ou o .env. Antes de novas migrações, faça backup e aplique as versões em sequência. Ainda não há outras versões.

## Contas e integrações

Cadastre um e-mail e senha de 10 a 128 caracteres. A sessão dura sete dias. A confirmação é obrigatória para administrar. No desenvolvimento privado, DEV_MAIL=1 sem SMTP mostra links temporários no terminal. Copie o link inteiro para o navegador e confirme. A opção não funciona em NODE_ENV=production. Em servidor compartilhado use DEV_MAIL=0 e configure SMTP_URL e FROM segundo o provedor, com TLS. Sem os dois modos não há entrega de links. A recuperação revoga todas as sessões. Sair encerra todas as sessões da conta.

Para Google, cadastre cliente OAuth web e URI de retorno igual a ORIGIN seguida de /api/google/callback. Configure GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET apenas no servidor. O login usa fluxo de código, PKCE, estado e UserInfo com e-mail verificado. Não há vinculação automática a cadastros locais.

## Curadoria

Defina ADMIN_EMAIL em minúsculas e reinicie. Entre com a conta verificada correspondente. Em Administração, revise a fonte e os critérios antes de publicar pelo formulário ou CSV UTF-8 separado por vírgulas. O campo de revisão mostra o arquivo antes do envio. Cabeçalho recomendado:

```csv
title,url,institution,category,area,mode,description,min,max,school,location,skills,desired,documents,steps,benefits,pay,free,hours,goal,deadline
```

Inclua os sete primeiros campos. Use URL HTTPS, data AAAA-MM-DD, idades inteiras, Remoto, Presencial ou Híbrido, e listas separadas por ponto e vírgula. Use aspas nos valores com vírgulas. Cada envio tem até 500 registros e corpo JSON de até 1 MB. Linhas inválidas impedem a publicação do lote. URLs normalizadas sem fragmento não se repetem. A auditoria registra operador, horário UTC e quantidade. A interface ainda não edita nem despublica registros. Use apenas fontes autorizadas e conferidas.

## Qualidade

```sh
npm run lint
npm run typecheck
npm run build
npm test
```

Os testes usam banco em memória, porta 39541 e Chromium instalado em /usr/bin/chromium. Para outro caminho defina CHROME. Use ambiente isolado para a suíte, que inicia o navegador sem sandbox. O teste grava uma captura temporária em /tmp. Os dados de teste nunca integram o catálogo distribuído.

## Implantação futura

Execute o build em ambiente confiável. Disponibilize dist, server.js, google.js, catalog.json, 001.sql, manifesto, lockfile e dependências num servidor Node com volume persistente. Rode uma única instância com npm start atrás de proxy HTTPS, ORIGIN igual ao domínio público, HOST privado acessível pelo proxy, NODE_ENV=production e segredos no gerenciador do ambiente. Restrinja permissões de arquivo, proteja logs e aplique limites por cliente no proxy. O limite local é por IP de conexão e pode ser compartilhado atrás de proxy. Hospedagem apenas estática não atende este backend.

Antes de abrir ao público, validar segurança, consentimento e retenção com atenção a adolescentes, política de privacidade, acessibilidade, recuperação de backup e qualidade das ofertas. Não há cobrança, envio de candidaturas, publicidade ou perfil público.
