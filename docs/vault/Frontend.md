---
tags: [smartdesk, frontend]
---

# Frontend

## Exclusão de conta — alteração local de 2026-12-05

Antes de excluir, a confirmação informa que chamados, diagnósticos, mensagens e registros de sincronização vinculados serão removidos permanentemente e que pendências ainda no computador do agente não são apagadas. A alteração ainda não foi publicada. Ver [[Perfis-de-Acesso]].

Ver também: [[Arquitetura]] · [[Perfis-de-Acesso]] · [[Chat-Tempo-Real]] · [[Seguranca]]

HTML/CSS/JavaScript sem framework, servido pelo backend.

| Arquivos | Responsabilidade |
| --- | --- |
| `frontend/login.html`, `login.js` | Login |
| `frontend/usuario/index.html`, `app.js` | Reparos, histórico e chamados do usuário |
| `frontend/tecnico/index.html`, `app.js` | Máquinas, chamados, relatório e cadastro |
| `frontend/shared/api.js` | Sessão, chamadas autenticadas e escapeHtml |
| `frontend/shared/chat.js` | Conexão, histórico e interface de chat |
| `frontend/shared/toast.js`, `style.css` | Notificações e estilo |

API e chat usam a origem atual, permitindo o mesmo código em localhost e no Render. Tokens ficam em sessionStorage; uma resposta HTTP 401 limpa a sessão e redireciona ao login.

Dados dinâmicos inseridos em HTML passam por escapeHtml. Mensagens de chat usam textContent. O botão Conversar do técnico conecta seu evento sem inserir o nome do usuário dentro de código inline.

A interface detecta `window.agente` para executar ações disponíveis no desktop. Sem o agente, os procedimentos são registros, não execução de comandos no computador. O executor do agente foi alinhado com o catálogo de reparo exibido no painel do usuário, mantendo nomes de tipo compatíveis com o histórico.

Ainda existem handlers inline nas páginas e dependência de Socket.IO por CDN. CSP estrita e remoção desses handlers são melhorias pendentes, não correções já concluídas.

## Interface local do Electron

A versão desktop utiliza `agente/renderer` para oferecer inicialização offline, fila e histórico locais. O frontend web descrito acima continua sendo servido pelo backend. O botão do portal abre chat e gestão técnica online. Consulte [[Modo-Offline]] para o estado atual.

## 2026-09-10 ? Falha de autentica??o na tela de entrada

A resposta 401 de /auth/login agora exibe o erro da API sem recarregar a p?gina ou informar sess?o expirada. Respostas 401 das rotas protegidas preservam a limpeza da sess?o e redirecionamento. Seis testes frontend passaram, incluindo regress?o para ambos os fluxos.

## 2026-09-14 — Font Awesome local no painel técnico

O menu técnico usa Font Awesome Free 7.3.1: máquinas, chamados, relatório, cadastro, saída e suporte. Ícones sólidos decorativos têm aria-hidden e acompanham rótulos visíveis; alinhamento fixo e espaçamento de 12 px mantêm os textos consistentes. Os arquivos fontawesome.min.css, solid.min.css e fa-solid-900.woff2 ficam em frontend/shared/vendor/fontawesome, com LICENSE.txt. O backend libera somente esses quatro caminhos explicitamente. Não há dependência de CDN para os ícones; isso não torna a API ou o painel disponíveis sem conexão ao servidor.

Para atualizar a biblioteca, mantenha CSS e fonte da mesma versão e a licença, atualizando também a cópia empacotada no Electron. Ver [[Agente-Desktop]]. Validação: 20 testes de segurança passaram, incluindo entrega dos arquivos e rejeição de caminhos não permitidos. Referências locais e 11 classes de ícones das duas telas verificadas. Inspeção visual no aplicativo, novo instalador e publicação no Render permanecem pendentes.

## 2026-09-17 — Identidade visual baseada na referência

Tema em shared/visual.css, carregado após o estilo base: barra lateral azul, logo fornecida, cartões claros, abas com destaque azul, cabeçalho e data local. Aplicado ao login e aos painéis web; os menus e formulários existentes permanecem. shared/visual.js cuida da data, títulos de navegação e acesso por teclado. O backend libera explicitamente esses dois arquivos e shared/img/logo.png.

A logo recebida tem fundo branco e traços quase brancos, em uma imagem 960x540. O arquivo original foi copiado sem edição raster; o CSS recorta a área visual, inverte e amplia o contraste sobre o fundo azul. A textura dos traços vem do arquivo recebido; um original transparente de melhor qualidade permitirá melhorar a nitidez sem mudar a marca. Não foram incluídas métricas fictícias de CPU, memória ou estado do computador.

Electron tem cópias locais de visual.css, visual.js e img/logo.png para que o pacote funcione sem depender da pasta frontend. Ao atualizar o tema, sincronize as duas cópias. Ver [[Agente-Desktop]]. Prévia visual usa identidade fictícia e respostas vazias; não valida autenticação ou dados de produção.

## 2026-09-18 — Logo transparente

A nova imagem fornecida substitui a logo anterior no frontend e no Electron. Confirmado PNG 960x540 com canal alpha e fundo transparente (alpha zero no canto). Removidos inversão, amplificação de brilho e mistura de cores do tema; a logo branca agora usa as cores originais. Mantido o enquadramento CSS das margens transparentes, sem edição do bitmap. Esta atualização substitui a limitação de contraste descrita em 17 de setembro. Ver [[Agente-Desktop]].

## Exclusão de contas

No painel técnico, abra **Cadastro**, localize nome e e-mail e use **Excluir** na linha desejada. Cancelar preserva a conta. Ao confirmar, a lista é atualizada após a resposta do servidor. A própria linha mostra **Sua conta**. Consulte [[Perfis-de-Acesso]] para os bloqueios.

## 2026-11-01 — Exclusão de contas

Na página Cadastro do painel técnico, a coluna Ações oferece Excluir para outras contas. A própria conta aparece como “Sua conta”. A confirmação identifica nome e e-mail e explica que a exclusão é permanente. Durante a solicitação, o botão fica desabilitado para impedir envios repetidos. Após sucesso, a lista é consultada novamente; erros da API são exibidos e permitem nova tentativa. Uma falha de atualização da lista após a exclusão é informada separadamente.

As regras e a preservação do histórico estão em [[Perfis-de-Acesso]]. Implementação em `frontend/tecnico/app.js`, `frontend/tecnico/index.html` e estilo específico em `frontend/shared/style.css`. Testes em `frontend/tests/contas.test.js`. Publicação no Render e inspeção visual no navegador ainda não executadas nesta entrega.

## Acesso local

Inicie o backend a partir da raiz do projeto com `.\.venv\Scripts\python.exe -B backend/run.py` e abra `http://127.0.0.1:3000/login.html`. Mantenha o processo em execução durante o uso. O HTML deve ser servido pelo backend, para que `/api` aponte para o mesmo servidor. Em 2026-11-01, a falta do servidor foi identificada durante o diagnóstico de `Failed to fetch`; após iniciá-lo, `/health` e `/login.html` retornaram 200. Autenticação com a senha real do usuário não foi testada.

## Revisão de 2026-11-05

Chat com seleção de contatos, reconexão e histórico recuperado; exclusão mostra os vínculos que impedem a operação de forma persistente. Detalhes em [[Chat-Tempo-Real]] e [[Perfis-de-Acesso]]. Validação em [[Testes-e-Validacao]]. Alterações locais, ainda não publicadas.

## 2026-11-26 — Validação de acesso e saída segura

O login web agora recusa e-mail ou senha preenchidos apenas com espaços antes de acionar a API; o servidor aplica a mesma regra. Ao sair, a sessão é apagada e a tela de login substitui a página protegida no histórico. As áreas de técnico e usuário também verificam a sessão quando o navegador restaura uma página pelo botão Voltar. Assim, uma tela anterior não deve voltar a exibir conteúdo protegido depois do logout.

Sessões armazenadas de forma corrompida são descartadas. A validação foi automatizada para os fluxos de login, sessão expirada, saída e restauração pelo histórico. Consulte [[Testes-e-Validacao]] e [[Registro-de-Alteracoes]]. Publicação e conferência visual no painel online continuam pendentes.
## Visibilidade de senha — 2026-12-06

Os campos de login, cadastro e confirmação da exclusão oferecem botão de olho com rótulo acessível para mostrar ou ocultar a senha. A senha volta a ficar oculta ao redefinir o formulário ou fechar a confirmação de exclusão. Ver [[Registro-de-Alteracoes]].
## Edição de contas — 2026-12-06

O cadastro técnico oferece edição de nome, e-mail, máquina e senha opcional das contas comuns, com confirmação da senha do técnico. As contas padrão aparecem protegidas, sem edição ou exclusão. O botão de edição acompanha o estilo do botão de exclusão. Falta verificar visualmente. Ver [[Registro-de-Alteracoes]].
