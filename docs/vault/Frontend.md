---
tags: [smartdesk, frontend]
---

# Frontend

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
