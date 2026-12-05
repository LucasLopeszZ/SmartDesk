# Guia de estudos de Análise e Desenvolvimento de Sistemas

Fundamentos, exemplos e prática • 14 disciplinas

Material de revisão • 25 de outubro de 2026

Aprenda os conceitos, acompanhe exemplos e tente resolver os exercícios antes de consultar as respostas.

Este guia organiza conteúdos comuns às disciplinas solicitadas. Não substitui a ementa da instituição nem confirma quais assuntos serão cobrados na avaliação. Os exemplos são didáticos e não representam uma auditoria do estado atual dos projetos citados.

Fonte editorial única: esta nota. O PDF é uma exportação para leitura e impressão.

## Como estudar com este guia

Comece por uma situação concreta: um usuário tenta cadastrar um produto, mas o preço está negativo. O que deve acontecer? Quem verifica o valor? Onde ele será armazenado? Como provar que o erro foi tratado? Essas perguntas conectam lógica, interface, back-end, banco e testes.

### Método em quatro passos

- Leia a pergunta inicial do capítulo e tente responder com o que já sabe.
- Estude os conceitos e acompanhe o exemplo, explicando cada etapa em voz alta.
- Feche o material e responda à atividade de fixação sem copiar.
- Compare com o gabarito. Registre o erro, sua causa e uma explicação corrigida.

### Uma sessão de 60 minutos

- 10 minutos: lembrar o conteúdo anterior sem consultar.
- 20 minutos: estudar um capítulo e seu exemplo.
- 20 minutos: resolver uma atividade ou implementar uma pequena parte do exercício.
- 10 minutos: corrigir e anotar o que ainda não conseguiu explicar.

### Como as matérias se conectam

Modelagem de projetos define problema, escopo e organização. Modelagem de sistemas descreve comportamento e estrutura. Lógica, programação, banco e desenvolvimento constroem funcionalidades. IHC e prototipagem ajudam a validar a interação. Implementação de projetos acompanha a execução integrada; implantação coloca a solução em uso. Testes e manutenção sustentam a qualidade. Eletroeletrônica e IoT acrescentam dispositivos físicos e conectividade.

### Exemplos relacionados às nossas conversas

O CRUD de produtos ajuda a estudar programação e banco. SmartDesk serve de contexto para chamados, permissões, integração e testes. O robô educacional ajuda a pensar em telas para crianças e integração com hardware. São relações didáticas, não afirmações de que você já domina os conteúdos.

## 01 • Fundamentos de Eletroeletrônica Aplicada

Pergunta inicial: por que um LED precisa de um circuito adequado, mesmo quando a fonte parece ter pouca tensão?

### Conceitos essenciais

Tensão, em volts (V), é a diferença de potencial elétrico. Corrente, em ampères (A), é o fluxo de carga. Resistência, em ohms (Ω), limita a corrente. A Lei de Ohm relaciona essas grandezas em um resistor: V = R × I. Potência, em watts (W), representa a taxa de transferência de energia: P = V × I.

Em série, a corrente é a mesma nos componentes e as resistências somam. Em paralelo, os ramos têm a mesma tensão e a corrente se divide. Corrente contínua mantém um sentido; corrente alternada muda de sentido periodicamente. Fontes convertem e regulam energia para alimentar circuitos.

### Componentes e sinais

- Resistor: limita corrente ou participa da divisão de tensão.
- Capacitor: armazena energia em um campo elétrico; ajuda em filtragem e temporização.
- Diodo: conduz predominantemente em um sentido. O LED emite luz quando polarizado adequadamente.
- Transistor: pode atuar como chave eletrônica ou amplificador.
- Sinal digital: representa níveis lógicos. AND exige todas as entradas verdadeiras; OR exige pelo menos uma; NOT inverte o valor.

### Exemplo resolvido

Suponha fonte de 5 V, LED com queda de 2 V e corrente desejada de 0,01 A. O resistor recebe 3 V. Logo, R = (5 − 2) / 0,01 = 300 Ω. A dissipação no resistor é P = 3 × 0,01 = 0,03 W. A escolha real considera valores comerciais, tolerâncias e especificações dos componentes. A Lei de Ohm foi aplicada ao resistor, não como modelo completo do LED.

### Medição e cuidado

Tensão é medida em paralelo; corrente, em série; resistência, com o circuito desenergizado. A escala e a entrada do multímetro precisam corresponder à medição. Não conecte um amperímetro diretamente entre os polos de uma fonte. Para estudo, use circuitos de baixa tensão; não pratique em rede elétrica ou fontes abertas.

Fixação 1: um resistor de 1.000 Ω recebe 5 V. Calcule corrente e potência. Qual seria o resultado de AND para entradas verdadeiro e falso?

## 02 • Lógica de Programação

Pergunta inicial: como impedir que uma nota inválida seja classificada como aprovada ou reprovada?

### Do problema ao algoritmo

Algoritmo é uma sequência finita e organizada de passos. Antes de programar, identifique entradas, processamento e saídas. Pseudocódigo descreve passos sem depender da sintaxe de uma linguagem; fluxograma representa decisões e fluxos graficamente.

Variáveis associam nomes a valores. Tipos comuns incluem inteiros, decimais, textos e booleanos. Operadores aritméticos calculam; relacionais comparam; lógicos combinam condições. Uma comparação como preço > 0 produz verdadeiro ou falso.

### Decisões, repetições e estruturas

- if/elif/else: escolhem um caminho conforme condições.
- for: percorre uma coleção ou sequência; while: repete enquanto uma condição for verdadeira.
- Lista: coleção ordenada. Dicionário: associa chaves a valores.
- Função: reúne uma tarefa, recebe parâmetros e pode retornar um resultado.
- Escopo: define onde um nome pode ser acessado. Evitar dependências globais facilita entender e testar funções.

### Exemplo resolvido: classificação de notas

Regra do exemplo: notas válidas vão de 0 a 10; aprovação a partir de 7; recuperação a partir de 5 e abaixo de 7; reprovação abaixo de 5.

```python
if nota < 0 or nota > 10:
    resultado = "Nota inválida"
elif nota >= 7:
    resultado = "Aprovado"
elif nota >= 5:
    resultado = "Recuperação"
else:
    resultado = "Reprovado"
```

O código pressupõe que nota já é numérica. A conversão de entrada textual também precisa de tratamento. A primeira condição usa OR: basta estar abaixo de 0 ou acima de 10 para ser inválida. O segundo elif só é alcançado após descartar notas iguais ou superiores a 7.

### Erros frequentes

Confundir atribuição com comparação; esquecer de atualizar a condição do while; usar AND para uma faixa impossível; acessar lista vazia; imprimir quando a função deveria retornar. Faça um teste de mesa: anote valores e acompanhe cada instrução.

Fixação 2: classifique −1, 5, 7 e 10. Depois descreva, sem código, como localizar um produto pelo ID e avisar quando ele não existir.

## 03 • Banco de Dados

Pergunta inicial: por que um chamado deve guardar o ID do usuário, em vez de repetir todos os dados dele?

### Modelar antes de consultar

Banco de dados armazena informações organizadas. O SGBD é o software que o gerencia. O modelo conceitual descreve entidades e relações; o lógico organiza tabelas e chaves; o físico define detalhes de implementação, tipos e índices.

Uma entidade, como Produto, possui atributos como nome e preço. Chave primária identifica cada registro; chave estrangeira referencia uma chave de outra tabela. Cardinalidades comuns são 1:1, 1:N e N:N; N:N costuma precisar de tabela associativa.

Normalização reduz redundância e anomalias. Em nível introdutório: 1FN evita grupos repetidos e exige valores atômicos no modelo; 2FN remove dependências parciais de chave composta; 3FN remove dependências transitivas entre atributos não-chave.

### Operações e consultas

- INSERT cria; SELECT consulta; UPDATE altera; DELETE exclui.
- WHERE filtra linhas; ORDER BY ordena; DISTINCT remove duplicatas do resultado.
- JOIN combina tabelas. INNER JOIN retorna correspondências; LEFT JOIN preserva as linhas da tabela à esquerda.
- COUNT, SUM e AVG agregam; GROUP BY forma grupos; HAVING filtra grupos.
- IS NULL verifica ausência de valor. Uma view comum é uma consulta nomeada, não necessariamente uma cópia armazenada.

```sql
SELECT c.nome, COUNT(p.id) AS total
FROM categorias c
LEFT JOIN produtos p ON p.categoria_id = c.id
GROUP BY c.id, c.nome;
```

A consulta conta produtos por categoria, incluindo categorias vazias. COUNT(p.id) ignora o NULL da ausência de correspondência; COUNT(*) contaria também essa linha produzida pelo LEFT JOIN.

### Consistência e integração

Transação reúne operações que devem ser concluídas ou desfeitas em conjunto. ACID significa atomicidade, consistência, isolamento e durabilidade. Índices podem acelerar consultas, mas consomem espaço e aumentam o trabalho de escrita. Use parâmetros nas consultas, sem concatenar entradas do usuário ao SQL. ORM aproxima objetos e tabelas, mas não elimina a necessidade de entender SQL.

Fixação 3: modele Usuário e Chamado, supondo um solicitante por chamado. Indique chave primária, chave estrangeira e cardinalidade.

## 04 • Modelagem de Projetos

Pergunta inicial: como saber se um projeto é viável antes de começar a programar?

### Definir o trabalho

Um projeto é um esforço temporário com objetivo definido. Modelá-lo envolve compreender o problema, identificar interessados e planejar entregas. Escopo estabelece o que será feito e os limites do trabalho. Objetivos devem permitir verificar resultados: “melhorar o atendimento” precisa ser transformado em uma meta observável.

Requisitos descrevem necessidades da solução. Entregas são resultados verificáveis, como um protótipo validado. Atividades são o trabalho para produzi-las. Uma EAP decompõe o escopo em partes gerenciáveis; o cronograma organiza duração, sequência e dependências.

### O que entra no planejamento

- Problema, justificativa, público-alvo e resultados esperados.
- Escopo, exclusões, entregas e critérios de aceitação.
- Pessoas, equipamentos, custos e responsabilidades.
- Viabilidade técnica, econômica e operacional.
- Riscos, premissas, restrições e respostas.
- Comunicação, acompanhamento e controle de mudanças.

### Exemplo aplicado ao SmartDesk

Problema didático: solicitações se perdem entre mensagens. Objetivo: centralizar abertura e acompanhamento de chamados. Escopo inicial: cadastro, login, abertura e listagem de chamados. Exclusão inicial: atendimento automático por IA.

Uma entrega pode ser “cadastro e consulta de chamados funcionando”. Critério de aceitação: “o solicitante vê o chamado recém-criado na sua lista, com identificador e status inicial”. O critério é verificável; “tela bonita” não define claramente uma condição de aprovação.

Se a equipe ainda não conhece a tecnologia de publicação, isso é um risco. Uma prova de conceito antecipada reduz a incerteza. Uma data fixa de apresentação é uma restrição. A disponibilidade presumida de um servidor é uma premissa a confirmar.

### Acompanhar sem perder o objetivo

Métodos iterativos permitem entregar pequenas partes e receber feedback. Kanban torna o trabalho visível; Scrum organiza ciclos e responsabilidades. Nenhum quadro substitui objetivos claros. Ao surgir uma funcionalidade nova, avalie impacto em prazo, custo e qualidade antes de incorporá-la ao escopo.

Fixação 4: para um CRUD de produtos, escreva um objetivo verificável, duas entregas, uma exclusão e um risco com ação de resposta.

## 05 • Modelagem de Sistemas

Pergunta inicial: como representar o que um sistema precisa fazer antes de escrever funções?

### Necessidades e regras

Requisito funcional descreve uma capacidade: “permitir abrir chamados”. Requisito não funcional expressa uma qualidade ou restrição: “responder à consulta em até dois segundos sob carga definida”. Regra de negócio representa uma política do domínio: “somente o responsável pode encerrar determinado atendimento”, se essa for a regra acordada.

Modelos ajudam pessoas a discutir a mesma solução e devem acompanhar decisões relevantes. Um diagrama não resolve requisitos ambíguos sozinho: é necessário discutir exceções e critérios de aceitação.

### Diagramas usuais

- Casos de uso: atores e objetivos atendidos pelo sistema.
- Classes: classes, atributos, métodos e relações.
- Atividades: etapas, decisões e caminhos de um processo.
- Sequência: troca de mensagens entre participantes ao longo do tempo.
- Entidade-relacionamento: estrutura dos dados persistidos.

### Exemplo: abrir um chamado

Ator: solicitante autenticado. Pré-condição: sessão válida. Fluxo principal: preencher título e descrição, enviar, validar, salvar e mostrar confirmação. Alternativa: título vazio; o sistema informa o problema e permite corrigir. Pós-condição de sucesso: chamado persistido com identificador e status inicial.

Um modelo pode conter Usuario e Chamado. Um usuário abre vários chamados; cada chamado tem um solicitante neste exemplo. A sequência pode representar tela, controlador, serviço e repositório: a tela envia dados, o serviço aplica regras e o repositório persiste.

### Camadas e MVC

MVC separa responsabilidades em Model, View e Controller. Model reúne dados e lógica do domínio; View apresenta; Controller recebe e coordena interações. Serviços e repositórios podem subdividir essas responsabilidades. MVC não exige exatamente três arquivos nem significa que toda regra deve ficar no controlador.

Um modelo de classes não é idêntico a um modelo de tabelas: objetos têm comportamentos e podem representar elementos que nunca serão persistidos. Evite produzir diagramas apenas para preencher documentação; use-os para esclarecer uma decisão ou comunicação.

Fixação 5: escreva um requisito funcional, um não funcional mensurável e uma regra de negócio para cadastro de produtos. Descreva o caminho alternativo quando o preço é inválido.

## 06 • Programação de Aplicativos

Pergunta inicial: o que acontece entre tocar em “Salvar” e ver um produto cadastrado na tela?

### Organização do código

Aplicativos combinam interface, eventos, processamento e dados. Na orientação a objetos, classe define estrutura e comportamentos; objeto é uma instância. Atributos representam estado e métodos representam ações. Encapsulamento organiza acesso ao estado. Herança especializa uma classe; composição monta um objeto a partir de outros. Polimorfismo permite usar uma interface comum com comportamentos diferentes.

Não é necessário criar uma classe para tudo. A escolha deve ajudar a representar responsabilidades, evitar repetição e tornar alterações mais seguras.

### Interface orientada a eventos

Evento pode ser clique, toque ou envio de formulário. O manipulador reage, obtém dados e chama a operação apropriada. Componentes incluem campos, botões, listas e mensagens. Navegação e estado precisam de controle: de qual tela o usuário veio e o que deve ser preservado?

### Exemplo de fluxo

- Usuário preenche nome, preço e quantidade.
- A interface detecta campos vazios e mostra orientação imediata.
- A aplicação envia a solicitação ao back-end ou chama uma camada local.
- A regra de negócio valida novamente os dados.
- O armazenamento confirma; a lista é atualizada.
- Em caso de falha, os dados preenchidos são preservados quando possível.

### Integrações importantes

Aplicativos podem persistir localmente ou consumir APIs. Requisições de rede demoram e podem falhar; operações longas não devem bloquear a interface. Trate carregamento, sucesso, erro e repetição da ação. Credenciais privadas de servidor não devem ser distribuídas dentro do aplicativo.

Autenticação identifica quem está usando o sistema. Autorização define o que essa pessoa pode fazer. Ter um token válido não significa ter permissão para todas as operações.

### Contexto dos projetos

Uma aplicação Android pode ter telas e eventos em Java/Kotlin. Um jogo educacional pode usar Pygame para entrada, atualização e desenho. As bibliotecas mudam; os princípios de estado, eventos, organização e tratamento de erros permanecem.

Fixação 6: descreva os estados de uma tela de login durante uma tentativa de acesso. O que a interface deve fazer se a rede falhar?

## 07 • Desenvolvimento de Sistemas

Pergunta inicial: por que uma validação no navegador não é suficiente para proteger o cadastro?

### Integrar as partes

Front-end apresenta informações e recebe ações. Back-end processa solicitações, aplica regras e coordena acesso aos dados. Banco mantém informações persistentes. API define como componentes se comunicam; JSON é um formato frequente de troca de dados.

No HTTP, a requisição tem método, endereço, cabeçalhos e, em alguns casos, corpo. A resposta contém status, cabeçalhos e conteúdo. GET consulta; POST costuma criar ou executar uma operação; PUT representa substituição; PATCH altera parcialmente; DELETE remove. Esses significados devem ser respeitados pelo contrato.

### Exemplo: cadastro de produto

A tela envia nome, preço e quantidade. A rota recebe; a camada responsável verifica autenticação e permissão, valida tipos e regras, grava no banco e responde. A interface interpreta o resultado e informa o usuário. Cada camada deve conhecer sua responsabilidade.

Respostas comuns: 200 para sucesso geral; 201 para criação; 400 para requisição inválida; 401 quando falta autenticação válida; 403 quando o acesso é recusado; 404 quando o recurso não existe; 409 para conflito; 500 para falha interna. O contrato deve definir o comportamento e o formato dos erros.

### Qualidade e segurança básicas

- Valide no servidor: o cliente pode ser modificado ou contornado.
- Use consultas parametrizadas e algoritmos específicos para hashing de senhas.
- Confira autorização no recurso solicitado, não só na tela.
- Separe configuração do código; não registre segredos em logs ou no Git.
- Trate erros sem expor detalhes internos ao usuário.
- Use migrações para acompanhar mudanças no esquema do banco.

### Git e depuração

Commit registra uma versão; branch permite uma linha de desenvolvimento; merge integra alterações. Versionamento não substitui backup completo do ambiente. Para depurar, reproduza o problema, observe entrada e saída de cada camada, formule uma hipótese e altere uma coisa de cada vez.

Fixação 7: explique o caminho de uma atualização de preço, da tela ao banco. Em quais pontos verificaria um problema se a tela mostrasse sucesso, mas o preço não mudasse?

## 08 • Internet das Coisas

Pergunta inicial: como controlar um dispositivo pela internet e saber se o comando realmente foi executado?

### Elementos de uma solução IoT

Sensores medem grandezas, como temperatura ou luminosidade. Atuadores produzem ações, como acender uma luz ou mover um motor. O dispositivo processa sinais e se comunica; uma aplicação acompanha dados e comandos. Uma arquitetura comum combina dispositivo, rede, serviço e interface.

Microcontroladores, como o ESP32, são adequados a tarefas embarcadas. Um computador de placa única, como o Raspberry Pi, executa sistema operacional e aplicações mais amplas. A escolha depende de processamento, consumo, interfaces, custo e conectividade.

### Comunicação

HTTP funciona com requisição e resposta. MQTT usa publicação e assinatura de tópicos por meio de um broker. Um sensor pode publicar em “sala/temperatura”; a aplicação assina o tópico. O protocolo não garante sozinho segurança ou confiabilidade: autenticação, permissões e tratamento de desconexão continuam necessários.

### Exemplo: luz controlada remotamente

A interface solicita “ligar”. O serviço registra o estado desejado. O dispositivo recebe o comando, aciona a saída e informa o resultado. A tela deve distinguir estado desejado de confirmado. Se o dispositivo estiver sem rede, uma escrita no serviço não comprova que a luz acendeu.

Um comando explícito como “definir ligado” é mais fácil de repetir com segurança que “inverter estado”: repetir a inversão pode desfazer o efeito anterior. Isso exemplifica idempotência, repetição sem novo efeito adicional sobre o resultado pretendido.

### Pontos de atenção

- Compatibilidade de tensão e corrente entre placa, sensor e atuador.
- Ruído nas leituras, frequência de amostragem e filtragem.
- Identificação do dispositivo e permissões por recurso.
- Conexão segura, atualização e proteção de credenciais.
- Falhas de rede, reconexão, filas e validade dos comandos.

O robô educacional permite relacionar hardware, interface e serviços. Usar uma placa eletrônica, por si só, não significa ter uma solução IoT completa.

Fixação 8: a tela mostra “ligado”, mas o dispositivo está desconectado. Qual informação falta? Proponha dois estados que tornem a situação clara.

## 09 • Prototipagem de Projetos

Pergunta inicial: como descobrir se uma ideia funciona antes de implementar tudo?

### Escolher o que validar

Protótipo é uma representação usada para aprender sobre uma solução. Baixa fidelidade pode ser um desenho em papel; alta fidelidade pode simular aparência e navegação próximas da versão final. A fidelidade deve ser suficiente para responder à pergunta do teste.

Wireframe organiza elementos da tela. Mockup mostra aparência. Protótipo interativo permite explorar fluxos. Prova de conceito investiga viabilidade técnica, como conectar aplicação e banco. MVP é uma versão com o mínimo necessário para entregar valor e aprender com uso real; não é sinônimo de qualquer rascunho.

### Ciclo de trabalho

- Definir a hipótese: o que você precisa descobrir?
- Criar a representação mais simples que permita testar a hipótese.
- Preparar tarefas e observar pessoas executando-as.
- Registrar dificuldades, evidências e sugestões.
- Ajustar e testar novamente.

### Exemplo: interface do robô educacional

Hipótese: a criança reconhece como iniciar a atividade sem ajuda. O protótipo mostra a tela inicial e botões. A tarefa é “comece um jogo”, sem apontar o botão correto. Observe tentativas, hesitações e necessidade de ajuda. A aprovação da aparência por um adulto não comprova que o público infantil consegue utilizar a tela.

### Prototipagem física

Em modelagem 3D, peças precisam considerar dimensões, espessuras, encaixes e tolerâncias. Um furo com o mesmo diâmetro nominal de um pino pode não encaixar após impressão. Testar uma pequena amostra evita imprimir toda a estrutura antes de validar a medida.

STL descreve a superfície da peça; o fatiador transforma a geometria em camadas e instruções compatíveis com a impressora. Orientação, suportes e material influenciam resistência e acabamento. Tinkercad, Fusion 360 e Blender foram relacionados ao projeto nas conversas anteriores.

Fixação 9: você precisa verificar se o usuário encontra o botão de abrir chamado. Que protótipo criaria, qual tarefa pediria e o que observaria?

## 10 • Implantação de Sistemas

Pergunta inicial: por que um sistema que funciona no computador do desenvolvedor pode falhar no servidor?

### Preparar o ambiente de uso

Implantar envolve disponibilizar a aplicação e verificar sua operação no destino. O ambiente precisa de versões compatíveis, dependências, configuração, rede, permissões e acesso aos dados. Desenvolvimento é o ambiente de construção; homologação permite validar; produção atende usuários reais.

Configuração inclui endereços de serviços, variáveis de ambiente e credenciais. Estas devem ser fornecidas por mecanismos adequados, sem inclusão no código versionado. Portas, DNS e HTTPS interferem no acesso mesmo quando o programa está correto.

### Sequência típica

- Identificar versão, dependências e requisitos de infraestrutura.
- Preparar backup e verificar a possibilidade de restauração.
- Validar versão e migrações em ambiente apropriado.
- Publicar aplicação e aplicar alterações de dados planejadas.
- Executar verificações rápidas de funções essenciais.
- Monitorar erros, orientar usuários e acompanhar a operação.

### Exemplo aplicado

Um CRUD funciona localmente, mas a listagem falha após publicação. Investigue: a aplicação iniciou? Endereço e porta estão corretos? A variável de conexão foi definida? O servidor alcança o banco? O usuário do banco tem permissão? Tabelas e migrações existem? Logs ajudam a localizar a camada que falhou.

### Migração e reversão

Migração pode significar mudar esquema ou transferir dados. Confira integridade, duplicatas e relações. Fazer backup não prova que a recuperação funciona: um teste de restauração fornece evidência melhor.

Rollback é reversão para uma condição anterior. Voltar apenas o código pode não bastar quando a versão alterou dados de forma incompatível. O plano deve considerar aplicação, esquema e dados. Publicação gradual ou piloto pode reduzir impacto.

Treinamento, manual de operação e definição de suporte também fazem parte da entrega. Instalar o programa não comprova aceitação pelos usuários.

Fixação 10: escreva cinco verificações antes de publicar um CRUD. Explique por que uma alteração de banco pode dificultar o rollback.

## 11 • Implementação de Projetos

Pergunta inicial: como transformar planejamento em entregas funcionais e verificáveis?

### Executar e integrar

Implementação de projetos costuma reunir a execução prática: construir componentes, integrar, acompanhar, validar e documentar. A delimitação da disciplina pode variar e se sobrepor a desenvolvimento de sistemas. O foco aqui é coordenar a entrega completa.

Uma tarefa bem descrita tem objetivo, entrada, saída e critério de conclusão. “Fazer o banco” é amplo; “criar tabelas de produto e categoria com relacionamento validado” permite verificar a entrega. Identifique dependências para evitar tarefas bloqueadas no fim.

### Exemplo: uma fatia completa

Em vez de produzir todas as telas antes de integrar, construa uma pequena operação de ponta a ponta: cadastrar produto, persistir e consultar. Essa fatia revela cedo problemas de contrato, validação, configuração e interface. Depois amplie para atualização, exclusão e casos de erro.

### Práticas de execução

- Dividir entregas em tarefas pequenas e rastreáveis.
- Definir contratos entre módulos: campos, tipos, erros e responsabilidades.
- Versionar alterações e integrar com frequência.
- Revisar código, validar requisitos e registrar problemas.
- Atualizar documentação junto com mudanças relevantes.
- Apresentar resultados com evidências e limitações.

### Critério de pronto

A funcionalidade não está pronta apenas porque o código foi escrito. Para cadastro, pode ser exigido: aceitar dados válidos, rejeitar inválidos, persistir, exibir resposta coerente e passar pelos cenários definidos. O critério deve ser adequado ao projeto e acordado antes da avaliação.

Se o botão existe, mas não grava, a interface foi construída parcialmente; a funcionalidade ainda não foi entregue. Se uma integração foi simulada, registre que a validação não ocorreu no serviço real.

### Mudanças e comunicação

Novos requisitos alteram trabalho e prioridades. Registre motivo, impacto, decisão e resultado. Ao apresentar, diferencie o que foi implementado, o que foi testado e o que permanece pendente. Isso evita confundir planejamento com execução.

Fixação 11: divida “implementar atualização de produto” em quatro tarefas verificáveis e escreva um critério de pronto.

## 12 • Interface Homem-Computador

Pergunta inicial: uma tela pode funcionar tecnicamente e ainda ser difícil de usar?

### Pessoas, tarefas e contexto

IHC estuda interação entre pessoas e sistemas. Usabilidade envolve conseguir realizar tarefas com eficiência e satisfação em um contexto de uso. Experiência do usuário é mais ampla: inclui percepções e expectativas. Acessibilidade busca permitir uso por pessoas com diferentes capacidades e formas de interação.

Conhecer o público ajuda a definir linguagem, tamanho dos elementos, navegação e quantidade de informação. Uma interface para crianças pequenas exige decisões diferentes de um painel usado por técnicos durante o atendimento.

### Princípios úteis

- Visibilidade: mostrar estado atual e resultado das ações.
- Consistência: manter nomes, padrões e comportamentos semelhantes.
- Reconhecimento: apresentar opções claras, reduzindo memorização.
- Prevenção: orientar antes que o erro aconteça.
- Recuperação: explicar o problema e como resolvê-lo.
- Controle: permitir cancelar ou voltar quando apropriado.

### Exemplo: formulário de produto

Um campo rotulado “Preço” é mais claro que uma caixa sem identificação. Informar formato e obrigatoriedade reduz erros. “Informe um preço maior que zero” ajuda mais que “Erro 400”. Preserve os demais campos após falha para evitar retrabalho.

Durante o envio, indique carregamento e evite ações duplicadas. Após salvar, informe sucesso e mostre o registro atualizado. Não mostre sucesso antes de receber confirmação.

### Acessibilidade e avaliação

Não dependa só de cor: acrescente texto ou símbolos compreensíveis. Cuide de contraste, legibilidade, ordem de foco, navegação por teclado, rótulos e alternativas textuais. Elementos semânticos ajudam tecnologias assistivas a interpretar a interface.

Teste de usabilidade observa pessoas realizando tarefas. Avaliação heurística é uma inspeção orientada por princípios. Ambas podem encontrar problemas, mas não são idênticas. Conte erros, pedidos de ajuda e conclusão da tarefa; gostar da aparência não garante boa usabilidade.

Fixação 12: uma tela marca erro somente com borda vermelha. Proponha três melhorias que ajudem a entender e corrigir o problema.

## 13 • Manutenção de Sistemas

Pergunta inicial: toda mudança feita após a entrega é uma correção de defeito?

### Tipos de manutenção

- Corretiva: resolve defeito, como venda que não atualiza estoque.
- Preventiva: reduz chance de problemas, como melhorar uma rotina frágil antes de causar falhas.
- Adaptativa: ajusta a mudanças externas, como alteração de API ou ambiente.
- Evolutiva: acrescenta ou melhora capacidades, como novo alerta de estoque mínimo.

A terminologia varia: alguns materiais usam “perfectiva” para melhorias de desempenho, manutenção e funcionalidades. Considere a classificação da disciplina e explique o motivo da mudança.

### Diagnosticar antes de alterar

Registre sintoma, impacto, condições de ocorrência e versão. Reproduza quando possível, observe logs, formule hipóteses e procure a causa. “O sistema está lento” é relato inicial; descobrir uma consulta repetida desnecessariamente fornece hipótese verificável.

Analise dependências, planeje a alteração, valide em ambiente apropriado e acompanhe o resultado. Uma correção pode introduzir outro problema; testes de regressão ajudam a identificá-lo.

### Exemplo: estoque incorreto

Sintoma: a venda aparece concluída, mas o estoque não diminui. Investigue se as duas operações são executadas, se há erro ignorado e se são coordenadas por uma transação. Não basta subtrair manualmente o estoque: corrija a causa e trate os dados afetados de maneira controlada.

### Plano de manutenção

Defina atividades, periodicidade, responsáveis, evidências e resposta a falhas. Inclua aplicação, banco e infraestrutura conforme o escopo. Backups precisam de retenção, proteção e restauração verificada. Controle de acesso e acompanhamento de versões também integram a operação.

RPO indica perda de dados tolerada em termos de tempo; RTO indica tempo-alvo de recuperação. Se o RPO é de uma hora, uma estratégia que só recupera o estado do dia anterior não atende à meta. SLA estabelece compromissos de serviço e critérios de acompanhamento.

Fixação 13: classifique: corrigir cálculo errado; adaptar integração alterada; adicionar relatório; reorganizar código frágil para reduzir falhas. Explique suas escolhas.

## 14 • Teste de Sistemas

Pergunta inicial: como demonstrar que uma funcionalidade atende ao requisito, inclusive com entradas inválidas?

### Fundamentos

Testar é executar ou avaliar software para obter evidências sobre seu comportamento. Um erro humano pode produzir defeito no código; quando ele se manifesta na execução, ocorre falha. Testes revelam problemas e reduzem incerteza, mas não provam ausência total de defeitos.

Caso de teste contém objetivo, pré-condições, entradas, passos e resultado esperado. Registre o observado e as evidências. “Deu certo” não explica o que foi verificado.

### Níveis e objetivos

- Unitário: verifica unidade pequena, normalmente isolada.
- Integração: verifica interação entre componentes, como serviço e banco.
- Sistema: avalia o sistema completo dentro do escopo definido.
- Aceitação: verifica critérios de negócio e adequação à necessidade do usuário.
- Funcional: avalia o que o sistema faz; não funcional: qualidades como desempenho e segurança.

Manual ou automatizado descreve a execução, não o nível. Reteste verifica se um defeito foi corrigido. Regressão busca efeitos indesejados em comportamentos anteriormente existentes.

### Técnicas de seleção de casos

Caixa-preta considera entradas, saídas e requisitos. Caixa-branca considera estrutura interna. Classes de equivalência agrupam entradas com comportamento esperado semelhante. Valores-limite exploram fronteiras, onde erros são frequentes.

Para quantidade inteira de 1 a 100, três classes são: abaixo de 1, de 1 a 100 e acima de 100. Casos próximos das fronteiras: 0, 1, 2, 99, 100 e 101. Texto, ausência de valor e número fracionário exigem cenários adicionais se puderem chegar à função.

### Exemplo integrado

Regra: rejeitar preço negativo. Um teste unitário verifica o validador. Integração verifica se o fluxo recusa a operação sem gravar no banco de teste. Sistema observa o preenchimento e a mensagem na interface. Simular dependência com mock ajuda no isolamento, mas não comprova comunicação real com ela.

Fixação 14: proponha um caso válido, um inválido e um de integração para cadastrar produto. Escreva o resultado esperado de cada um.

## Oficina • Um CRUD conectando as disciplinas

### Situação-problema

Uma pequena loja precisa cadastrar, consultar, atualizar e excluir produtos. Cada produto possui ID, nome, preço, quantidade e categoria. Use um ambiente de estudo e escreva sua própria implementação; os passos abaixo são um roteiro, não uma solução pronta.

### Regras didáticas

- Nome obrigatório após remover espaços das extremidades.
- Preço maior que zero; use representação decimal adequada para valores monetários.
- Quantidade inteira e maior ou igual a zero.
- Categoria deve existir; o ID do produto é único.
- Atualização e exclusão de ID inexistente devem produzir resposta definida.

### Construção progressiva

1. Lógica: descreva cada operação em pseudocódigo. Teste nome vazio, lista vazia e ID inexistente.

2. Dados: modele Categoria e Produto. Escolha tipos e chaves. Prefira geração de IDs pelo banco, sem depender de “maior ID + 1”, que pode colidir com acessos simultâneos.

3. Back-end: defina entradas, validações, resultados e erros. Construa uma operação por vez. Ela só está pronta quando o erro também tem tratamento.

4. Interface: crie formulário e listagem simples, com mensagens claras e preservação dos dados em caso de falha.

5. Integração: confirme que o produto salvo reaparece em uma consulta posterior. Recarregar a página ajuda a distinguir persistência de uma mudança apenas visual.

6. Testes: valide uma regra isolada; depois, a operação com banco de teste; por fim, o fluxo pela interface.

7. Entrega: documente configuração, validações e limitações. Planeje publicação e recuperação, sem realizar alterações em produção como exercício.

### Perguntas para explicar seu código

Onde a entrada é convertida? Onde a regra é aplicada? Quem grava? O que acontece se o banco falhar? Como a interface sabe o resultado? Qual teste evidencia cada comportamento? Se você responde apontando os trechos correspondentes, está entendendo a integração.

## Exercícios integradores • Tente antes do gabarito

### Caso A — O produto desapareceu

A interface mostra “Cadastro concluído”. O produto aparece na lista, mas some após atualizar a página.

15. Apresente duas hipóteses e a evidência que procuraria para confirmar cada uma. Não conclua a causa apenas pelo sintoma.

16. Escreva um caso de teste que detecte o problema, com pré-condição, passos e resultado esperado.

### Caso B — Mudança no serviço

Uma API externa altera o formato da resposta. A aplicação deixa de interpretar o status. A equipe corrige o mapeamento e publica nova versão.

17. Qual tipo de manutenção melhor descreve a adaptação? Quais verificações de integração e regressão faria?

18. Antes da publicação, quais informações de implantação e reversão precisam estar definidas?

### Caso C — Dados e permissões

O solicitante só pode consultar seus próprios chamados. Um usuário modifica manualmente o ID na requisição.

19. Por que esconder botões não resolve? Onde deve existir a verificação de permissão?

20. Proponha dois usuários e dois chamados fictícios para testar acesso permitido e negado. Quais resultados esperaria?

### Caso D — Dispositivo e interface

Um painel envia um comando IoT. O serviço recebe, mas o dispositivo está sem rede.

21. Diferencie solicitação recebida de execução confirmada. Escreva mensagens que mostrem esses estados sem induzir ao erro.

22. Que protótipo usaria para avaliar se uma pessoa entende o comando pendente? Como observaria sua compreensão sem explicar a tela antes?

### Autoavaliação

Marque: consegui sozinho; consegui com consulta; ainda não consegui. Reestude primeiro o conceito por trás do erro. A qualidade da explicação importa mais que memorizar as palavras do gabarito.

## Gabarito comentado • Fixações 1 a 7

### 1 — Eletroeletrônica

I = V / R = 5 / 1.000 = 0,005 A, ou 5 mA. P = V × I = 0,025 W. AND entre verdadeiro e falso resulta em falso, pois exige todas as entradas verdadeiras.

### 2 — Lógica

−1 é inválida; 5 fica em recuperação; 7 e 10 representam aprovação. Para buscar: receber ID, percorrer coleção, comparar cada ID, retornar o encontrado e só informar ausência após terminar sem correspondência. Não confunda posição na lista com identidade do produto.

### 3 — Banco

Usuario pode ter id como chave primária. Chamado pode ter id como primária e solicitante_id como estrangeira para Usuario. Relação 1:N: um usuário abre vários chamados; cada chamado tem um solicitante. NOT NULL pode impedir chamado sem solicitante quando essa for a regra.

### 4 — Projeto

Objetivo: permitir cadastrar e consultar produtos persistidos até o fim da iteração. Entregas: modelo de dados validado e fluxo de cadastro/consulta funcional. Exclusão: pagamento. Risco: dificuldade de conexão; resposta: prova de conceito antes de construir todas as telas. Outras respostas coerentes e verificáveis são válidas.

### 5 — Sistema

Funcional: cadastrar produto. Não funcional: responder à consulta em até dois segundos no ambiente e carga definidos no plano de teste. Regra: preço maior que zero. Alternativa: rejeitar preço inválido, informar correção e não persistir. Desempenho precisa de condições de medição definidas.

### 6 — Aplicativo

Estados: aguardando preenchimento, enviando, autenticado e erro. Se a rede falhar, informar que não foi possível concluir, liberar nova tentativa e preservar o identificador quando apropriado. Não mostrar sucesso sem confirmação. Diferencie falha de comunicação de credenciais incorretas quando houver evidência.

### 7 — Desenvolvimento

Fluxo: formulário, requisição, rota, autorização, validação, atualização e resposta. Verifique corpo enviado, ID, resposta HTTP, logs, registros alterados e confirmação da transação. Confira se a interface exibe sucesso antecipado ou mantém dados antigos. A ordem das camadas depende da arquitetura.

## Gabarito comentado • Fixações 8 a 14

### 8 — IoT

Falta confirmação do dispositivo. Estados: “comando enviado, aguardando confirmação” e “ligado, confirmado pelo dispositivo”. Outro pode ser “dispositivo offline”. O serviço receber a solicitação não prova execução física.

### 9 — Prototipagem

Um wireframe ou protótipo navegável simples pode bastar. Peça “registre um problema para o suporte”. Observe onde procura, em que clica, se conclui e se pede ajuda. Não diga onde está o botão; isso alteraria a avaliação.

### 10 — Implantação

Verifique dependências e versões, configuração, conectividade e permissões, migrações, restauração do backup e funções essenciais. Alterações de esquema podem tornar a versão anterior incompatível. Rollback precisa considerar esses efeitos, não só trocar arquivos.

### 11 — Implementação

Tarefas: definir contrato; implementar validação e persistência; conectar formulário; executar cenários. Pronto: produto existente é atualizado e consultado com novo valor; entradas inválidas são rejeitadas; ID inexistente recebe resposta coerente; cenários e limitações estão documentados.

### 12 — IHC

Adicionar mensagem textual próxima ao campo, indicar como corrigir e associar erro ao campo de forma acessível. Não dependa só de cor; preserve dados e permita teclado. “Preço deve ser maior que zero” é mais acionável que “Valor errado”.

### 13 — Manutenção

Cálculo errado: corretiva. Integração alterada externamente: adaptativa. Novo relatório: evolutiva. Código frágil reorganizado para reduzir problemas: preventiva no contexto. Justifique pela motivação principal e terminologia da disciplina.

### 14 — Testes

Válido: nome preenchido, preço 10,00, quantidade 2 e categoria existente; esperar criação identificável. Inválido: preço −1; esperar rejeição sem gravação. Integração: cadastrar pela camada da aplicação com banco de teste e consultar; esperar dados coerentes e categoria correta. Prepare e limpe os dados de teste.

## Gabarito comentado • Casos 15 a 22

### 15 e 16 — Persistência

Hipótese 1: a tela só alterou a lista em memória; verifique se houve requisição de criação. Hipótese 2: a gravação falhou, mas o erro foi ignorado; verifique resposta, logs e banco. Outra possibilidade: a consulta usa filtros ou ambiente diferentes.

Teste: com aplicação e banco de teste disponíveis, cadastrar produto identificável, aguardar resposta, recarregar e pesquisar. Esperado: exatamente o registro criado, com dados corretos. Esse fluxo é teste de sistema quando exercita interface e aplicação completa no escopo definido.

### 17 e 18 — Mudança externa

A motivação é adaptativa. Integração verifica novo contrato e respostas de erro; regressão verifica funções dependentes do status. Antes de publicar, defina versão, configuração, validação, backup aplicável, monitoramento, critério de reversão e responsável. Confirme se a versão antiga funciona com a API alterada: voltar o código pode não recuperar o serviço.

### 19 e 20 — Autorização

A requisição pode ser enviada sem usar os botões. O back-end deve verificar identidade autenticada e permissão sobre o recurso, sem confiar em usuário informado pelo cliente.

Exemplo fictício: A é solicitante do chamado 1; B, do chamado 2. A consulta de A ao chamado 1 é permitida; ao chamado 2 é negada sem revelar dados. A API pode definir 403 ou 404 para essa situação; mantenha o contrato e impeça exposição.

### 21 e 22 — Confirmação e compreensão

“Solicitação recebida; aguardando dispositivo” indica recebimento. “Ação confirmada pelo dispositivo” indica confirmação posterior. Sem sensor de retorno, a confirmação pode comprovar apenas acionamento da saída, não funcionamento físico da carga. Explicite o que realmente foi observado.

Use protótipo com estados conectado, pendente e desconectado. Peça para enviar comando e explicar o que acontece. Observe se a pessoa interpreta pendente como concluído, se espera ou repete. Avalie a tela sem ensinar previamente seu significado.

## Roteiro de revisão e glossário

### Dez sessões de revisão

1. Lógica: condições, repetições e teste de mesa; refaça a fixação 2.
2. Banco: modelos, chaves e SQL; desenhe Produto e Categoria.
3. Modelagem: requisitos, fluxos, escopo e critérios de aceitação.
4. Aplicativos: objetos, eventos, navegação e estados.
5. Desenvolvimento: percorra uma requisição e explique erros possíveis.
6. IHC e prototipagem: desenhe uma tela e avalie uma tarefa.
7. Implementação e implantação: planeje entregas e publicação.
8. Manutenção e testes: classifique alterações e escreva cenários.
9. Eletroeletrônica e IoT: resolva o cálculo e explique confirmação.
10. Integração: resolva casos 15 a 22 e reestude respostas incompletas.

Se o foco da avaliação continuar sendo CRUD com banco, front-end e back-end, dedique mais prática às sessões 1, 2, 4, 5 e 8. Não é preciso dominar tudo antes de construir uma pequena operação integrada.

### Termos para lembrar

- API: contrato de comunicação entre componentes.
- CRUD: criar, consultar, atualizar e excluir dados.
- Deploy: publicação de uma versão em um ambiente.
- Endpoint: ponto de acesso a uma operação de API.
- Framework: estrutura que orienta construção da aplicação.
- Mock: substituto controlado de dependência em teste.
- ORM: mapeamento entre objetos e estruturas relacionais.
- Payload: dados transportados em mensagem ou requisição.
- Persistência: armazenamento que permite recuperação posterior.
- Refatoração: mudança interna preservando comportamento observável.
- Regressão: efeito indesejado sobre comportamento anterior.
- Rollback: reversão de alteração ou transação, conforme o contexto.

### Referência de escopo

Material autoral baseado no panorama desta conversa e em fundamentos gerais. Não houve consulta à ementa oficial, validação de versões de ferramentas nem execução dos exemplos nos projetos. Os exercícios foram preparados para estudo; siga as orientações do docente para critérios específicos da avaliação.

<!-- DOCUMENTACAO: trecho abaixo nao faz parte da exportacao -->

## Registro editorial

- PDF: [Guia-de-Estudos-ADS.pdf](../../output/pdf/Guia-de-Estudos-ADS.pdf).
- Relacionadas: [[Índice]], [[Registro-de-Alteracoes]], [[Arquitetura]], [[Testes-e-Validacao]] e [[Plano-de-Implantacao]].
- Esta nota é a fonte única do guia; o PDF é exportação. Exemplos não descrevem o estado atual de implementação do SmartDesk.
- Aprofundamento: [[Guia-Metodos-e-Ordenacao]] — processos, Scrum, Kanban, complexidade e ordenação.
