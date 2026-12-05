# Métodos de desenvolvimento e algoritmos de ordenação

Guia detalhado de estudo • ADS • 25 de outubro de 2026

Scrum, Kanban e outros modelos; Bubble Sort, Merge Sort e outros algoritmos.

Material autoral com explicações, exemplos fictícios, tabelas, exercícios e respostas. A interpretação adotada para os nomes digitados foi Bubble Sort e Merge Sort. A fonte editorial é esta nota; o PDF é a versão diagramada.

## 01 • Duas perguntas, dois grupos de assuntos

Pergunta inicial: organizar a equipe e organizar uma lista são o mesmo tipo de problema?

### Organização do trabalho

Modelos de desenvolvimento ajudam a decidir como planejar, construir, validar e entregar software. Scrum estrutura colaboração e aprendizagem em ciclos; Kanban ajuda a administrar fluxo. Cascata, modelo V e espiral descrevem outras formas de organizar o ciclo de vida. XP enfatiza práticas de engenharia. Esses termos não são todos categorias equivalentes.

### Organização dos dados

Algoritmos de ordenação recebem elementos e os reorganizam segundo uma regra. Ordenar preços, nomes ou datas é diferente de priorizar uma funcionalidade. Bubble Sort e Merge Sort são algoritmos; Scrum não é um algoritmo de ordenação, e Kanban não é uma linguagem de programação.

| Grupo | Pergunta principal | Exemplo no contexto de estudo |
| :--- | :--- | :--- |
| Processo e gestão | Como trabalhar e entregar valor? | Planejar a funcionalidade de chamados |
| Algoritmos | Como transformar uma entrada em saída? | Colocar chamados por data crescente |
| Critério de negócio | O que é mais importante? | Atender primeiro um incidente crítico |

### Como usar o material

Leia primeiro o problema, tente uma resposta e acompanhe o exemplo. Nos algoritmos, escreva cada estado da lista no papel. Só depois consulte os códigos de referência no final. Nas questões de gestão, justifique a escolha com contexto: volume de interrupções, riscos, dependências e feedback.

Todos os cenários do SmartDesk apresentados aqui são simulações de estudo. Não descrevem mudanças implementadas no projeto. As tabelas de complexidade se referem às versões dos algoritmos explicitadas no texto.

### Objetivos de aprendizagem

- Explicar responsabilidades, eventos e artefatos do Scrum.
- Usar limites de trabalho em andamento e interpretar métricas de fluxo.
- Comparar abordagens sem tratar uma delas como solução universal.
- Executar ordenações manualmente e explicar suas invariantes.
- Comparar tempo, memória, estabilidade e comportamento em casos extremos.

## 02 • Agilidade, planejamento e feedback

Pergunta inicial: ser ágil significa desenvolver sem planejar ou documentar?

### A ideia principal

O Manifesto Ágil valoriza colaboração, interação humana, software utilizável e capacidade de responder a mudanças. Isso não elimina processos, ferramentas, contratos, documentação ou planos: eles continuam úteis, mas precisam servir à entrega e à aprendizagem. [S1]

Imagine passar meses construindo uma tela e descobrir só no fim que ela não atende ao usuário. Uma entrega menor permite observar o uso e ajustar decisões antes de multiplicar o erro. O benefício vem da informação obtida e da capacidade de agir sobre ela, não de simplesmente dividir o calendário.

### Três palavras importantes

- Iterativo: revisitar e melhorar uma solução ao longo de ciclos.
- Incremental: acrescentar capacidades utilizáveis ao produto.
- Adaptativo: ajustar decisões conforme novas evidências e mudanças.

Um sistema pode ser iterativo e incremental ao mesmo tempo. Primeiro disponibiliza abertura de chamados; depois acrescenta acompanhamento. Entre as versões, melhora o formulário com base nas dificuldades observadas. [S2, S3]

### Exemplo autoral: o objetivo por trás da tarefa

Tarefa vaga: “fazer uma tela de chamados”. Resultado desejado: “permitir ao usuário registrar um problema e recuperar o número do atendimento”. Essa segunda descrição ajuda a decidir se formulário, banco, resposta e listagem precisam funcionar juntos.

Uma tela demonstrável, mas incapaz de salvar, pode ensinar algo durante a prototipagem. Ela não comprova que o fluxo de atendimento foi entregue. O tipo de evidência deve corresponder ao objetivo.

### Equívocos comuns

Agilidade não é aceitar toda solicitação imediatamente, dispensar testes, trabalhar sempre com urgência ou medir produtividade por quantidade de reuniões. Documentação curta e atualizada pode ser essencial; documentação extensa pode ser necessária em determinados contextos. O problema é produzir conteúdo sem uso ou abandonar informações necessárias à operação.

Para refletir: se uma equipe entrega mais funcionalidades, mas aumenta defeitos e retrabalho, quais medidas você observaria além da quantidade entregue?

## 03 • Cascata e modelo V

Pergunta inicial: quando organizar o trabalho por etapas pode ajudar e quando isso atrasa a descoberta de problemas?

### Cascata

Na representação clássica, o trabalho progride por fases: requisitos, projeto, implementação, testes e operação. O planejamento e a aprovação de resultados de cada etapa têm destaque. Mudanças podem exigir revisão de decisões anteriores; não são magicamente impossíveis. [S4]

Exemplo autoral: uma equipe recebe uma especificação estável de importação de arquivos. Pode definir formato, construir o processamento e validar os resultados contra exemplos conhecidos. O risco aumenta se o suposto formato estável mudar ou se a necessidade real nunca tiver sido confirmada.

### Modelo V

Relaciona especificações e decomposição da solução às atividades de verificação e validação. Testes são planejados a partir do que deverá ser comprovado, não apenas improvisados após programar. As associações exatas variam conforme o modelo adotado. [S4]

| Definição da solução | Verificação ou validação relacionada |
| :--- | :--- |
| Necessidades do usuário | Aceitação da solução |
| Requisitos do sistema | Testes do sistema |
| Arquitetura e interfaces | Testes de integração |
| Projeto de componentes | Testes unitários |

### Exemplo autoral: recuperar senha

Necessidade: a pessoa deve recuperar acesso de maneira adequada. Requisito: o link deve expirar no prazo definido. Projeto: serviço de tokens e envio de mensagem. Testes: verificar expiração isoladamente, comunicação entre componentes e o fluxo completo de recuperação.

Verificar pergunta se o produto satisfaz as especificações; validar pergunta se atende à necessidade no contexto de uso. Um formulário pode seguir todos os campos especificados e ainda não resolver o problema do usuário.

### Como avaliar o uso

Etapas explícitas ajudam na rastreabilidade, mas não substituem feedback antecipado. Se houver dúvida sobre usabilidade, um protótipo antes da construção completa pode reduzir incerteza. A classificação do processo não deve servir de justificativa para ignorar informação nova.

## 04 • Incremental, iterativo, espiral e prototipagem

Pergunta inicial: melhorar uma funcionalidade e acrescentar outra são a mesma coisa?

### Incremental e iterativo na prática

Incremento acrescenta uma capacidade; iteração revisita uma solução. Considere este plano fictício:

| Entrega | Capacidade acrescentada | Melhoria de algo existente |
| :--- | :--- | :--- |
| 1 | Abrir chamado e obter protocolo | Ajustar mensagens do formulário |
| 2 | Consultar status | Simplificar a abertura |
| 3 | Atribuir responsável | Melhorar busca e filtros |

Acrescentar uma camada técnica isolada nem sempre entrega um incremento utilizável ao usuário. Uma tabela de banco pronta é progresso técnico; o fluxo que salva e consulta o chamado representa uma capacidade mais completa. [S2, S3]

### Espiral: decidir a partir do risco

A família de modelos em espiral organiza ciclos que reduzem riscos. Em cada volta, esclarecem-se objetivos, investigam-se alternativas e riscos, desenvolve-se ou valida-se uma solução e planeja-se a continuidade. Não é apenas desenhar fases em círculo. [S5]

Exemplo autoral: o maior risco do robô educacional é a fluidez da aplicação no hardware disponível. Antes de produzir todas as fases do jogo, a equipe mede uma pequena cena no dispositivo. Se o resultado for inadequado, muda a solução com custo menor. Em outra volta, o risco principal pode ser a compreensão da interface pelas crianças.

### Prototipagem: aprender com uma representação

Um protótipo descartável responde a uma pergunta e pode ser abandonado. Um evolutivo é aprimorado até integrar a solução. Tornar um protótipo código de produção exige avaliar qualidade, segurança e manutenção; não basta ele parecer funcionar.

Uma prova de conceito pode testar conectividade; um protótipo de tela pode testar navegação. Escolha a representação pela dúvida a resolver. Se a dúvida é o significado do botão, não é necessário construir toda a infraestrutura para observar a primeira reação.

Para refletir: qual risco você investigaria primeiro em uma integração com um dispositivo que ainda nunca utilizou?

## 05 • Scrum: fundamentos e responsabilidades

Pergunta inicial: quem decide o valor, quem realiza o trabalho e quem ajuda o Scrum a funcionar?

### O que é Scrum

Scrum é um framework para trabalho complexo. Apoia-se em transparência, inspeção e adaptação; seus valores incluem compromisso, foco, abertura, respeito e coragem. O Scrum Team é multifuncional e autogerenciável, geralmente com dez pessoas ou menos. Há três responsabilidades formais: Product Owner, Scrum Master e Developers. [S6]

### Product Owner

Responde por maximizar o valor e pela gestão eficaz do Product Backlog, incluindo objetivo, ordenação e clareza dos itens. Pode delegar atividades, mantendo a responsabilidade. Não precisa ser a pessoa que digita cada descrição, nem um comitê que decide tudo por votação. [S7]

### Scrum Master

Ajuda a estabelecer Scrum e a aumentar a efetividade do time. Atua no entendimento da prática, na melhoria da colaboração e na remoção de impedimentos por meio de atuação e facilitação. Não é definido como chefe distribuidor de tarefas ou fiscal de presença. [S8]

### Developers

São as pessoas comprometidas em criar o incremento utilizável: o nome inclui diferentes competências necessárias ao produto, não apenas programadores. Planejam o trabalho da Sprint, cuidam da qualidade e adaptam o plano diariamente. [S6]

### Exemplo autoral: necessidade urgente

Surge um pedido de relatório enquanto o time desenvolve abertura de chamados. O Product Owner avalia o valor e a ordem das necessidades; os Developers discutem viabilidade e impacto no plano; o Scrum Master pode ajudar a esclarecer acordos e remover obstáculos de comunicação. Ninguém precisa transformar a discussão em uma disputa por autoridade técnica.

Se uma tarefa está bloqueada por acesso ao ambiente, o impedimento deve ficar visível. Abrir várias tarefas novas para esconder a espera aumenta trabalho em andamento, mas não resolve o bloqueio.

Para refletir: “o Product Owner define a prioridade” significa que ele precisa decidir todos os detalhes da implementação? Justifique.

## 06 • Scrum: artefatos, metas e qualidade

Pergunta inicial: uma lista de tarefas concluídas é suficiente para dizer que houve entrega de valor?

### Os três artefatos

| Artefato | O que torna visível | Compromisso associado |
| :--- | :--- | :--- |
| Product Backlog | Necessidades ordenadas para melhorar o produto | Product Goal |
| Sprint Backlog | Meta, itens selecionados e plano de execução | Sprint Goal |
| Incremento | Resultado integrado e utilizável | Definition of Done |

O Product Backlog evolui com aprendizagem. Refinar é esclarecer, dividir e dimensionar itens; é uma atividade contínua, não um evento formal adicional obrigatório. O Sprint Backlog é um plano dos Developers, atualizado conforme aprendem. Um incremento precisa atender à Definition of Done; pode haver vários na mesma Sprint. [S9, S10, S11]

### Exemplo autoral: metas em diferentes níveis

Product Goal: permitir que o suporte acompanhe solicitações em um único sistema. Sprint Goal: permitir ao solicitante registrar um problema e consultar seu protocolo. Itens selecionados: formulário, persistência, confirmação e consulta básica. O objetivo cria ligação entre os itens, em vez de juntar tarefas sem relação.

### Aceitação de um item versus Definition of Done

Critérios de aceitação descrevem comportamentos específicos: “título vazio é rejeitado” ou “o protocolo aparece após salvar”. A Definition of Done descreve condições de qualidade comuns ao incremento, por exemplo integração revisada, verificações acordadas concluídas e documentação necessária atualizada. Um item pode satisfazer uma demonstração e ainda não cumprir o padrão de qualidade.

Esses exemplos de critérios são escolhas do cenário, não listas obrigatórias universais do Scrum. User stories, story points, planning poker e burndown podem ser utilizados, mas não são exigências do Scrum Guide.

### O que não está pronto

Suponha que o cadastro grave corretamente, mas os testes de permissão previstos ainda não foram realizados. Se isso viola a Definition of Done acordada, o trabalho não deve ser apresentado como parte pronta do incremento. Tornar a situação visível permite decidir o próximo passo sem criar uma aparência falsa de conclusão.

## 07 • Scrum: eventos e seus objetivos

Pergunta inicial: por que Review e Retrospective não são a mesma reunião?

A Sprint é um período de duração fixa de até um mês e contém os demais eventos. Uma nova Sprint começa após a anterior. O escopo pode ser esclarecido e renegociado durante o aprendizado, sem colocar a Sprint Goal em risco. [S12]

| Evento | Objetivo central | Limite no guia |
| :--- | :--- | :--- |
| Sprint Planning | Definir por que, o que e como trabalhar | Até 8 h para Sprint de um mês |
| Daily Scrum | Inspecionar progresso e adaptar o plano | 15 minutos por dia útil |
| Sprint Review | Inspecionar resultado com interessados e adaptar próximos passos | Até 4 h para Sprint de um mês |
| Sprint Retrospective | Melhorar qualidade e forma de trabalhar | Até 3 h para Sprint de um mês |

Para Sprints menores, Planning, Review e Retrospective geralmente são mais curtas; os máximos não são metas de duração. [S13–S16]

### Planning: produzir um plano coerente

O Scrum Team colabora para definir a meta; os Developers selecionam itens em diálogo com o Product Owner e planejam a execução. Capacidade disponível e trabalho anterior ajudam na previsão. Não é compromisso de cumprir qualquer volume imposto externamente. [S13]

### Daily: ajustar o trabalho

Os Developers inspecionam avanço rumo à meta e ajustam ações. Não é necessário responder sempre a três perguntas fixas. Discussões técnicas longas podem continuar depois com quem precisa participar. A adaptação não fica restrita à Daily. [S14]

### Review: observar o produto

Time e interessados inspecionam o resultado e o contexto, discutindo o que fazer a seguir. A apresentação pode ajudar, mas não deve substituir a conversa. A Review não é uma autorização obrigatória para liberar valor; um incremento pode ser entregue antes. [S15, S11]

### Retrospective: melhorar o processo

O time examina sua colaboração, práticas e ferramentas e escolhe melhorias. Exemplo autoral: após perceber retrabalho por critérios ambíguos, combina esclarecer exemplos antes de iniciar itens semelhantes. A ação deve ser observável, e não apenas “comunicar melhor”. [S16]

## 08 • Uma Sprint fictícia no SmartDesk

Pergunta inicial: como sair de “vamos fazer chamados” para um resultado verificável?

### Cenário didático

O time escolhe uma Sprint de duas semanas. Isso é uma escolha do exemplo, não uma duração obrigatória. A meta é permitir abrir um chamado e recuperar seu protocolo. Há disponibilidade limitada porque parte da equipe também estuda.

| Momento | Decisão ou evidência |
| :--- | :--- |
| Antes do início | Esclarecer campos, permissões e exemplos de erro |
| Planning | Selecionar cadastro e consulta coerentes com a meta |
| Durante o trabalho | Integrar pequenas partes e observar bloqueios |
| Daily | Ajustar o plano se a persistência não estiver funcionando |
| Review | Solicitar que interessados usem o fluxo pronto |
| Retrospective | Escolher uma melhoria concreta na forma de trabalhar |

### Uma mudança no meio do ciclo

Chega um pedido de gráficos avançados. O time discute seu valor e impacto. Se ele não for necessário para a meta atual, pode ser ordenado no Product Backlog. Um erro que impede gravar chamados, por outro lado, ameaça diretamente a meta e exige atenção.

Não se deve concluir que “nada muda na Sprint”, nem que qualquer pedido pode entrar sem consequências. A discussão precisa considerar a meta, qualidade e capacidade real.

### Evidências ao final

O usuário consegue preencher dados válidos, receber protocolo e consultar o chamado persistido. Entradas inválidas são rejeitadas com orientação. As verificações acordadas na Definition of Done foram realizadas. Esses resultados dizem mais que “fechamos oito tarefas”.

### Medidas sem transformar tudo em ranking

Compare objetivo e resultado; observe defeitos, tempo de espera e feedback. Se o time usar pontos, não os trate como horas universais ou indicador para comparar pessoas e equipes. Aumentar a estimativa dos itens pode aumentar a soma de pontos sem aumentar valor.

Exercício mental: se todos os itens planejados forem concluídos, mas o usuário ainda não conseguir abrir um chamado, o que estava errado na seleção dos itens ou no critério de conclusão?

## 09 • Kanban: visualizar e controlar o fluxo

Pergunta inicial: começar mais tarefas faz o trabalho terminar mais rápido?

Kanban busca melhorar fluxo de valor. O guia consultado destaca definir e visualizar o fluxo, gerenciar ativamente os itens e melhorar o fluxo. É necessário explicitar estados, início e fim, políticas de movimentação e controle de WIP — trabalho iniciado e ainda não terminado. [S17]

### Um quadro didático

| A fazer | Desenvolvimento — limite 2 | Validação — limite 1 | Concluído |
| :--- | :--- | :--- | :--- |
| Relatório simples | Cadastro de chamado | Consulta por protocolo | Login |
| Filtro por status | Mensagem de erro | — | — |

Os limites são escolhas do exemplo. WIP do fluxo é 3: dois itens em desenvolvimento e um em validação. A lista “A fazer” ainda não faz parte do trabalho iniciado nessa definição.

### Sistema puxado

Se validação está cheia, mover mais trabalho para lá viola a política. Antes de iniciar outro item, a equipe pode ajudar a concluir, investigar uma falha ou remover um bloqueio. O foco sai da ocupação individual e vai para o término do trabalho.

Um quadro com cartões, sozinho, não evidencia que o fluxo está sendo gerenciado. As decisões sobre entrada, conclusão e capacidade precisam ser utilizadas no dia a dia.

### Políticas explícitas do exemplo

- Entrar em desenvolvimento exige objetivo e exemplos mínimos compreendidos.
- Ir para validação exige implementação integrada e verificações iniciais.
- Concluir exige evidência dos critérios acordados.
- Bloqueio recebe motivo, data e responsável pela próxima ação.
- Um item bloqueado continua sendo WIP; movê-lo para uma coluna separada não apaga o trabalho iniciado.

### Urgência com critério

É possível definir uma política para trabalho urgente, mas chamá-lo de urgente não cria capacidade. Registre impacto nos demais itens. Se tudo vira exceção, a política normal deixa de orientar o fluxo.

Para refletir: no quadro acima, o que você faria se o item em validação estivesse parado por falta de acesso ao banco de teste?

## 10 • Kanban: métricas com um exemplo numérico

Pergunta inicial: como diferenciar demora de um item, quantidade concluída e trabalho acumulado?

| Medida | Definição operacional neste exemplo |
| :--- | :--- |
| WIP | Itens iniciados e ainda não concluídos |
| Throughput | Quantidade concluída por unidade de tempo |
| Cycle time | Tempo entre início e conclusão do item |
| Work item age | Tempo desde o início de um item ainda aberto |
| Lead time | Aqui: tempo entre solicitação e conclusão |

As quatro primeiras são métricas de fluxo destacadas pelas referências. Lead time pode ter fronteiras diferentes em outras organizações; declare sempre o início e o fim da medição. Esperas fazem parte do tempo transcorrido. [S18]

### Dados fictícios em uma linha de tempo

Dias são números em um relógio contínuo; subtraímos datas, sem contagem inclusiva de calendário.

| Item | Solicitado | Iniciado | Concluído |
| :--- | :--- | :--- | :--- |
| A | 1 | 3 | 7 |
| B | 2 | 4 | 8 |
| C | 4 | 6 | Em aberto no dia 10 |

Para A: cycle time = 7 − 3 = 4 dias; lead time = 7 − 1 = 6 dias. Para B: cycle time = 4 dias; lead time = 6 dias. A idade de C no dia 10 é 10 − 6 = 4 dias. O WIP nesse momento é 1, supondo que não existam outros itens.

### Interpretar sem exagerar

No intervalo de cinco dias que vai do instante 5 ao 10, foram concluídos dois itens: throughput = 2/5 = 0,4 item por dia. Isso não promete que toda tarefa futura terminará em 2,5 dias. Tamanho, dependências e mudanças no fluxo influenciam o resultado.

Uma SLE expressa expectativa com probabilidade, por exemplo “85% em até oito dias”, sustentada por histórico e fronteiras explícitas. Não é garantia individual. Evite prever com confiança excessiva usando apenas dois itens fictícios.

Melhorar fluxo exige olhar tendências, distribuição e bloqueios. Um item envelhecendo pode merecer ação antes de piorar a média dos concluídos.

## 11 • Scrum e Kanban: comparação útil

Pergunta inicial: é possível usar práticas de fluxo em uma equipe Scrum?

Sim. Uma equipe pode usar visualização, limites de WIP e métricas para melhorar o trabalho dentro de suas Sprints. A combinação precisa preservar os elementos do Scrum se o time afirma seguir esse framework. “Scrumban” é um nome usado para combinações; ele não identifica uma única receita universal.

| Aspecto | Scrum | Kanban |
| :--- | :--- | :--- |
| Organização temporal | Sprints de duração fixa | Fluxo; não exige Sprints |
| Responsabilidades | PO, Scrum Master e Developers | Não impõe essas responsabilidades |
| Planejamento | Meta e plano da Sprint | Reposição conforme políticas e capacidade |
| Controle do trabalho | Meta, inspeção e adaptação | WIP, políticas e gestão do fluxo |
| Mudanças | Considerar a Sprint Goal | Considerar capacidade e políticas |
| Entrega | Incrementos utilizáveis; podem sair durante a Sprint | Conforme conclusão e políticas de entrega |

Síntese comparativa apoiada nas definições oficiais; os cenários abaixo são interpretações didáticas. [S6, S12, S17]

### Cenário A: construir um módulo novo

Há necessidade de discutir um objetivo de produto e revisar resultados em uma cadência. Scrum pode oferecer uma estrutura útil. Ainda será preciso resolver qualidade técnica, integração e dependências: os eventos não escrevem o código.

### Cenário B: atendimento com chegadas variáveis

Novos incidentes entram ao longo do dia. A equipe precisa visualizar filas, limitar simultaneidade e definir urgências. Kanban pode ajudar a organizar esse fluxo. Isso não significa ausência de reuniões, prazos ou planejamento.

### Cenário C: equipe com produto e suporte

Antes de escolher um nome, observe quanto trabalho é interrompido e quais classes de demanda existem. Pode haver capacidade reservada e políticas diferentes. Copiar uma agenda de reuniões sem compreender a demanda não resolve o problema.

### O critério de escolha

Pergunte: o objetivo pode ser mantido por um ciclo? Qual é a frequência de interrupções? Quem decide prioridades? Onde o trabalho espera? Como a qualidade é verificada? A resposta deve ligar uma prática a uma necessidade, em vez de afirmar que “um é sempre melhor”.

## 12 • XP, Lean e DevOps

Pergunta inicial: um processo bem organizado garante código confiável e publicação segura?

### XP: práticas de engenharia

Extreme Programming enfatiza desenvolvimento com feedback técnico frequente. Entre suas práticas estão testes, integração contínua, programação em par, projeto simples e refatoração. TDD trabalha em pequenos ciclos: teste que falha pela razão esperada, implementação suficiente e melhoria interna preservando comportamento. [S19]

Exemplo autoral: antes de alterar o cálculo de uma taxa, registre um caso verificável. Faça a mudança, confira o resultado e reorganize o código sem mudar a regra. Escrever um teste depois de terminar pode ser útil, mas não reproduz o mesmo ciclo de TDD.

### Lean: valor e desperdício

Lean examina valor para o usuário, fluxo de atividades, trabalho puxado e melhoria contínua. A intenção é reduzir desperdícios e melhorar a entrega. [S20]

No exemplo de suporte, registrar o mesmo chamado em três planilhas pode gerar retrabalho. Uma aprovação aguardando vários dias também pode dominar o tempo total. Não conclua que toda documentação é desperdício: o que sustenta segurança, entendimento e operação pode ter função necessária.

### DevOps: desenvolvimento e operação conectados

DevOps aproxima pessoas, processos e tecnologia ao longo da construção, entrega e operação. Versionamento, automação, integração contínua, monitoramento e aprendizagem com falhas são práticas relevantes. [S21]

CI integra e verifica mudanças com frequência. Entrega contínua mantém a solução em condição de publicação, podendo haver decisão humana para liberar. Implantação contínua automatiza a publicação das mudanças aprovadas pelo processo. Ter um pipeline isolado não comprova colaboração nem qualidade.

### Combinação autoral

Uma equipe pode usar Scrum para metas e ciclos, Kanban para fluxo, práticas XP para o código e DevOps para entrega e operação. O nome de cada abordagem explica um foco; não são opções obrigatoriamente excludentes.

Para refletir: se o gargalo é esperar uma semana para liberar ambiente, adicionar mais programadores resolve necessariamente a demora?

## 13 • Escolhendo uma abordagem por contexto

Pergunta inicial: qual problema a prática escolhida deve resolver?

A tabela é uma síntese didática de uso possível, não uma indicação universal. Risco, estabilidade dos requisitos, disponibilidade de usuários e dependências precisam ser considerados.

| Abordagem | Foco | Atenção necessária |
| :--- | :--- | :--- |
| Cascata | Sequência de etapas e aprovações | Feedback tardio pode aumentar retrabalho |
| Modelo V | Relação entre especificações e verificação | Rastreabilidade não substitui validação real |
| Incremental | Acrescentar capacidades utilizáveis | Integrar incrementos sem quebrar o existente |
| Iterativa | Melhorar com repetição e aprendizagem | Definir o que aprender em cada ciclo |
| Espiral | Reduzir riscos ao longo de ciclos | Investigar riscos de forma efetiva |
| Prototipagem | Validar dúvidas com representações | Não confundir demonstração com produção |
| Scrum | Metas, ciclos e adaptação do produto | Evitar eventos sem propósito |
| Kanban | Fluxo, WIP e políticas explícitas | Evitar quadro sem gestão de capacidade |
| XP | Feedback e disciplina técnica | Práticas precisam ser executadas com qualidade |
| Lean | Valor, fluxo e redução de desperdício | Evitar otimizar uma etapa e piorar o todo |
| DevOps | Colaboração entre construir e operar | Automação precisa de observabilidade e controle |

### Um raciocínio que você pode usar na prova

Primeiro, descreva a situação. Depois, identifique a dificuldade principal. Por fim, ligue uma prática a essa dificuldade e cite uma limitação.

Exemplo autoral: “Há muitas solicitações simultâneas e pouca visibilidade de bloqueios. Um fluxo visual com limite de WIP pode tornar o acúmulo visível e incentivar conclusão. Porém, limitar cartões não resolve sozinho a falta de acesso ao ambiente.”

### Não confunda ferramenta com método

Um quadro pode existir em papel ou software. Uma Sprint pode ser registrada em diferentes ferramentas. Escolher Trello, Jira ou outro produto não determina automaticamente a qualidade do processo.

Bases conceituais: [S2–S6, S17, S19–S21].

## 14 • Ordenação: chaves, estabilidade e memória

Pergunta inicial: ordenar duas pessoas com a mesma idade deve trocar a posição delas?

Ordenar é reorganizar elementos conforme uma relação de ordem. A chave pode ser preço, nome, data ou uma combinação. Antes do algoritmo, defina crescente ou decrescente, tratamento de empates e valores ausentes. [S22]

### Estabilidade

Um algoritmo estável preserva a ordem relativa dos elementos com chaves iguais. A letra abaixo identifica o registro, mas não participa da comparação:

| Entrada | Resultado estável por valor | Outro resultado ordenado, mas instável |
| :--- | :--- | :--- |
| 3A, 1X, 3B, 2Y | 1X, 2Y, 3A, 3B | 1X, 2Y, 3B, 3A |

Ambos estão em ordem numérica; somente o primeiro mantém A antes de B. Estabilidade não significa “nunca troca itens” nem “sempre tem o mesmo tempo”. Ela depende da implementação e da regra aplicada nos empates.

### In-place e memória auxiliar

Na convenção utilizada aqui, in-place usa espaço auxiliar constante para o rearranjo, à parte das ressalvas sobre pilha recursiva. Bubble, Selection e Insertion tradicionais podem trabalhar na própria lista. Merge Sort tradicional sobre arrays normalmente usa memória auxiliar linear.

Modificar a lista original não prova que o algoritmo usa O(1) de memória. A implementação pode alterar o objeto original e ainda reservar espaço temporário internamente.

### Duas propriedades de correção

A saída precisa estar ordenada e conter exatamente os elementos da entrada, com a mesma multiplicidade. Para [2, 1, 2], devolver [1, 2] falha porque perde um elemento. Devolver [2, 1, 2] preserva elementos, mas não ordena.

### Invariante: o que permanece verdadeiro

É uma propriedade mantida ao longo do algoritmo. No Selection Sort, após cada etapa, o prefixo contém os menores itens em suas posições finais. A invariante ajuda a explicar por que o procedimento funciona, além de decorar o código.

## 15 • Complexidade: entender o crescimento

Pergunta inicial: por que um algoritmo aceitável para 20 itens pode ficar inviável para 200 mil?

### O que significa n

n é a quantidade de elementos. Complexidade de tempo descreve como o trabalho cresce com n; complexidade de espaço descreve memória adicional. O( ) indica um limite superior assintótico. Θ( ) indica uma ordem de crescimento ajustada, com limites superior e inferior. Neste guia, as tabelas usam O( ) como resumo dos limites usuais das versões descritas.

Melhor caso, caso médio e pior caso são cenários de entrada. O( ) não significa, por definição, “pior caso”: é preciso dizer de qual cenário estamos falando. Caso médio também exige hipóteses sobre as entradas.

### Contagens ilustrativas, não segundos

| n | n | n × log2(n), aproximado | n² |
| :--- | :--- | :--- | :--- |
| 10 | 10 | 33 | 100 |
| 100 | 100 | 664 | 10.000 |
| 1.000 | 1.000 | 9.966 | 1.000.000 |
| 10.000 | 10.000 | 132.877 | 100.000.000 |

São funções de crescimento, não medições de execução nem contagens exatas de um algoritmo. Constantes, implementação, custo das comparações e hardware influenciam o tempo real.

### De onde vêm n² e n log n?

No Selection Sort, a procura pelos menores faz (n−1) + (n−2) + ... + 1 = n(n−1)/2 comparações. O termo dominante é quadrático. No Merge Sort equilibrado, há aproximadamente log2(n) níveis, com trabalho linear de intercalação por nível.

### Tempo e memória são compromissos diferentes

Usar um vetor auxiliar pode permitir uma intercalação simples e previsível. Evitá-lo pode exigir outro algoritmo ou uma variante mais complexa. A escolha precisa considerar tamanho dos dados, espaço disponível, estabilidade e comportamento esperado.

Pergunta de revisão: se n dobra, n² cresce por um fator de quatro. Isso significa que todo programa quadrático será exatamente quatro vezes mais lento? Por quê?

## 16 • Bubble Sort: vizinhos fora de ordem

Pergunta inicial: como fazer o maior número chegar ao final comparando apenas vizinhos?

Bubble Sort percorre pares adjacentes e troca os que estão na ordem errada. Em ordem crescente, uma passagem da esquerda para a direita leva um dos maiores valores da região ativa ao final. Na passagem seguinte, essa posição final pode ser excluída. Se uma passagem não fizer trocas, a lista já está ordenada. [S23]

### Lógica em pseudocódigo

```text
para fim de n-1 até 1:
    houve_troca = falso
    para j de 0 até fim-1:
        se lista[j] > lista[j+1]:
            trocar os dois
            houve_troca = verdadeiro
    se não houve_troca:
        encerrar
```

### Uma passagem em [5, 1, 4, 2, 8]

| Par observado | Decisão | Lista após a decisão |
| :--- | :--- | :--- |
| 5 e 1 | Trocar | [1, 5, 4, 2, 8] |
| 5 e 4 | Trocar | [1, 4, 5, 2, 8] |
| 5 e 2 | Trocar | [1, 4, 2, 5, 8] |
| 5 e 8 | Manter | [1, 4, 2, 5, 8] |

Uma passagem não garante ordenação completa: 4 ainda está antes de 2. O último elemento, 8, já está no lugar esperado.

### Custo e estabilidade

Com parada antecipada, uma entrada já ordenada exige uma passagem: O(n). Caso médio e pior caso são O(n²). O espaço auxiliar é O(1) na versão in-place. Sem a parada antecipada, a implementação com todas as passagens também faz trabalho quadrático no melhor caso.

Trocar apenas quando o elemento à esquerda é estritamente maior preserva empates. Trocar também quando são iguais pode destruir a estabilidade.

### Erro comum

Parar após a primeira comparação sem troca é incorreto. A decisão de encerrar deve ocorrer após uma passagem inteira sem trocas. O restante da lista ainda pode conter inversões.

## 17 • Bubble Sort: rastreamento completo

Pergunta inicial: quantas comparações e trocas acontecem antes da parada?

Reutilize [5, 1, 4, 2, 8] com região ativa diminuindo e parada após uma passagem sem troca.

| Passagem | Comparações de pares | Trocas | Estado ao final |
| :--- | :--- | :--- | :--- |
| 1 | 4 | 3 | [1, 4, 2, 5, 8] |
| 2 | 3 | 1 | [1, 2, 4, 5, 8] |
| 3 | 2 | 0 | [1, 2, 4, 5, 8] |
| Total | 9 | 4 | Ordenada |

### Detalhe da segunda passagem

Compare 1 com 4: mantenha. Compare 4 com 2: troque, obtendo [1, 2, 4, 5, 8]. Compare 4 com 5: mantenha. A região ativa termina antes do 8, pois sua posição já foi fixada.

A lista já está ordenada ao final da segunda passagem, mas a implementação ainda precisa comprovar isso. Na terceira, compara 1 com 2 e 2 com 4. Como não houve troca, encerra.

### Comparação não é troca

A comparação testa uma relação; a troca movimenta valores. Uma lista pode exigir muitas comparações e poucas trocas. Por isso, “contar operações” exige definir o que está sendo contado. Os números acima contam comparações entre elementos, não verificações de controle dos laços.

### Justificativa da correção

Depois de cada passagem, o maior elemento da parte ativa está no final dessa parte. Essa região final cresce. Se nenhuma troca ocorre em toda a parte ativa, seus pares vizinhos já estão em ordem. Com o sufixo fixado, a lista inteira está ordenada.

### Faça você mesmo

Aplique a mesma regra a [4, 3, 2, 1]. Anote a lista ao final de cada passagem e conte comparações e trocas separadamente. Não consulte o gabarito ainda.

Observação: os rastreamentos deste material foram construídos para as versões explicitadas. Outra otimização, como guardar a posição da última troca, pode alterar a contagem sem mudar o resultado final.

## 18 • Selection Sort: escolher o menor restante

Pergunta inicial: e se, em vez de trocar vizinhos várias vezes, você procurasse o menor e o colocasse diretamente na próxima posição?

Selection Sort procura o menor elemento da região ainda não ordenada e o troca com seu primeiro elemento. Repete a procura na região restante. A versão tradicional usa O(n²) comparações e O(n) trocas, com espaço auxiliar O(1). [S24]

### Exemplo autoral

| Etapa | Menor da parte restante | Lista após a troca |
| :--- | :--- | :--- |
| Entrada | — | [5, 1, 4, 2, 8] |
| 1 | 1 | [1, 5, 4, 2, 8] |
| 2 | 2 | [1, 2, 4, 5, 8] |
| 3 | 4, já na posição | [1, 2, 4, 5, 8] |
| 4 | 5, já na posição | [1, 2, 4, 5, 8] |

### Pseudocódigo

```text
para i de 0 até n-2:
    menor = i
    para j de i+1 até n-1:
        se lista[j] < lista[menor]:
            menor = j
    se menor != i:
        trocar lista[i] com lista[menor]
```

### Por que não melhora só porque a entrada está ordenada?

O algoritmo continua procurando o menor no restante da lista. Na versão apresentada, não há uma verificação capaz de evitar essas procuras. São n(n−1)/2 comparações em todos os casos, independentemente do número de trocas.

### Por que a versão de trocas é instável?

Considere [2A, 2B, 1X]. Ao trocar 1X com 2A, o resultado é [1X, 2B, 2A]. Os dois registros de valor 2 inverteram sua ordem. Há variantes estáveis com deslocamentos, mas elas não são a versão tradicional analisada aqui.

Invariante: ao final da etapa i, o prefixo já contém os menores elementos em ordem e em suas posições finais. A região restante ainda precisa ser examinada.

## 19 • Insertion Sort: inserir na parte ordenada

Pergunta inicial: como você organiza cartas quando recebe uma carta de cada vez?

Insertion Sort mantém um prefixo ordenado. Retira conceitualmente a próxima chave, desloca os elementos maiores e insere a chave no espaço correto. É uma técnica simples e útil para entender ordenação incremental de dados. [S25]

### Exemplo autoral

| Chave inserida | Elementos deslocados | Lista após inserir |
| :--- | :--- | :--- |
| 1 | 5 | [1, 5, 4, 2, 8] |
| 4 | 5 | [1, 4, 5, 2, 8] |
| 2 | 5 e 4 | [1, 2, 4, 5, 8] |
| 8 | Nenhum | [1, 2, 4, 5, 8] |

A entrada original é [5, 1, 4, 2, 8]. O primeiro elemento constitui o prefixo inicial, que já é ordenado por ter tamanho 1.

### Pseudocódigo

```text
para i de 1 até n-1:
    chave = lista[i]
    j = i-1
    enquanto j >= 0 e lista[j] > chave:
        lista[j+1] = lista[j]
        j = j-1
    lista[j+1] = chave
```

### Tempo e memória

Se a lista já está ordenada, quase não há deslocamentos: O(n). Caso médio usual e pior caso são O(n²). Memória auxiliar O(1). Quanto menor o número de inversões, menor tende a ser o trabalho de deslocamento, o que explica a utilidade em entradas quase ordenadas.

### Estabilidade e cuidado com índices

Deslocar apenas valores estritamente maiores preserva a ordem entre iguais. Guardar a chave é necessário porque a posição original será sobrescrita pelos deslocamentos. A condição j >= 0 evita ultrapassar o começo da lista; em linguagens como Python, índices negativos têm significado e podem esconder um erro lógico.

Invariante: antes de inserir a próxima chave, o prefixo anterior está ordenado. A inserção amplia esse prefixo mantendo a propriedade.

## 20 • Merge Sort: dividir, ordenar e intercalar

Pergunta inicial: como resolver uma ordenação grande usando ordenações menores?

Merge Sort divide a sequência, ordena recursivamente cada parte e intercala os resultados. Uma sequência de zero ou um elemento já está ordenada: esse é o caso base. Na versão tradicional sobre arrays, o trabalho é O(n log n) em melhor, médio e pior caso, com memória auxiliar O(n). [S26]

### O que significa recursão?

Uma função chama a si mesma para resolver uma versão menor do problema. Precisa existir um caso base e progresso em direção a ele. Dividir sem reduzir o tamanho ou esquecer a parada pode causar recursão interminável até o limite do ambiente.

{{MERGE_TREE}}

### Como intercalar

Mantenha um índice em cada lista já ordenada. Compare os primeiros elementos ainda não consumidos e copie o menor para a saída. Avance somente o índice da lista de onde o item saiu. Quando uma lista terminar, copie o restante da outra.

### Por que intercalar custa O(n)?

Cada elemento é transferido uma vez para a saída naquela intercalação. Não é necessário procurar novamente o menor em toda a lista, porque cada metade já está ordenada. Essa pré-condição é essencial.

### Estabilidade

Em caso de empate, selecionar primeiro o item da metade esquerda preserva a ordem relativa original. A intercalação estável torna a versão descrita estável. Selecionar a direita primeiro em empates pode inverter registros iguais.

Para refletir: dividir [8, 3, 5, 1] em [8, 3] e [5, 1] já produz duas listas prontas para intercalar? O que precisa acontecer antes?

## 21 • Merge Sort: exemplo completo de intercalação

Pergunta inicial: depois de dividir, como os números voltam à ordem correta?

Entrada autoral: [8, 3, 5, 1]. A divisão produz [8, 3] e [5, 1], depois [8], [3], [5] e [1]. Intercalar [8] com [3] produz [3, 8]. Intercalar [5] com [1] produz [1, 5]. Agora é possível realizar a intercalação final.

| Etapa | Próximos candidatos | Escolha | Saída parcial |
| :--- | :--- | :--- | :--- |
| 1 | 3 e 1 | 1, da direita | [1] |
| 2 | 3 e 5 | 3, da esquerda | [1, 3] |
| 3 | 8 e 5 | 5, da direita | [1, 3, 5] |
| 4 | Só resta 8 | Copiar restante | [1, 3, 5, 8] |

### O que os índices representam

No início, i = 0 aponta para 3 e j = 0 aponta para 1. Ao escolher 1, apenas j avança. Ao escolher 3, apenas i avança. Ao escolher 5, a direita termina. O restante da esquerda já está ordenado e pode ser copiado sem nova comparação com a outra lista.

### Contagem neste exemplo

A intercalação de [8] com [3] faz uma comparação entre elementos; a de [5] com [1] faz outra. A final faz três. Total: cinco comparações entre elementos, além do controle de índices e chamadas. Copiar o restante não exige comparação com a outra metade.

### De onde vem log n?

Para quatro elementos, há duas camadas de combinação. Para oito, três; para dezesseis, quatro. A cada aumento por fator dois, surge aproximadamente um nível. Em cada nível, as intercalações percorrem, no total, uma quantidade linear de elementos.

### Teste de entendimento

Intercale [2, 6, 9] com [1, 3, 7]. Registre candidato esquerdo, candidato direito, escolha e saída parcial. Não reorganize visualmente tudo de uma vez: o objetivo é executar o procedimento, e não só descobrir a resposta.

Erro comum: concatenar as metades ordenadas. [3, 8] + [1, 5] resulta em [3, 8, 1, 5], que não está ordenada. Concatenar e intercalar são operações diferentes.

## 22 • Quick Sort: particionar em torno de um pivô

Pergunta inicial: como separar valores menores e maiores antes de ordenar cada grupo?

Quick Sort escolhe um pivô, particiona os elementos em relação a ele e aplica o processo às partes. Há várias escolhas de pivô e estratégias de particionamento. O caso médio usual é O(n log n), mas partições muito desequilibradas podem levar a O(n²). [S27]

### Exemplo conceitual com três grupos

Entrada: [5, 1, 4, 2, 8]. Escolha didática: pivô 4. Partição conceitual: menores [1, 2], iguais [4], maiores [5, 8]. Ordene os grupos de menores e maiores e reúna os resultados. Essa apresentação usa listas auxiliares para explicar a ideia; não é uma execução de particionamento in-place.

### Uma partição in-place, passo a passo

Para entender a versão de Lomuto, use [4, 2, 5, 1, 3], com o último valor como pivô. Um índice i delimita a região dos valores menores ou iguais a 3.

| Valor examinado | Decisão | Lista |
| :--- | :--- | :--- |
| 4 | Deixar fora da região menor | [4, 2, 5, 1, 3] |
| 2 | Ampliar região menor e trocar | [2, 4, 5, 1, 3] |
| 5 | Deixar fora | [2, 4, 5, 1, 3] |
| 1 | Ampliar região menor e trocar | [2, 1, 5, 4, 3] |
| Pivô 3 | Colocar após a região menor | [2, 1, 3, 4, 5] |

O pivô ficou em sua posição final nessa variante, mas [2, 1] ainda precisa de ordenação. Outras partições, como Hoare, têm contratos diferentes e não devem ser misturadas sem cuidado.

### Limitações e memória

Usar sempre o último valor como pivô pode gerar partições ruins em uma entrada já ordenada. Escolhas aleatórias reduzem a probabilidade de sequências ruins, mas não eliminam o pior caso teórico. A versão in-place típica é instável e usa pilha O(log n) em partições equilibradas, chegando a O(n) no pior caso de recursão simples.

## 23 • Heap Sort: retirar o maior repetidamente

Pergunta inicial: como encontrar repetidamente o maior valor sem pesquisar a lista inteira a cada vez?

Heap Sort constrói um heap e extrai sucessivamente seu maior elemento para ordenar de forma crescente. Um max-heap é uma árvore binária completa na qual cada pai tem valor maior ou igual ao dos filhos. Isso não significa que todos os elementos estejam globalmente ordenados. [S28]

### Representação em array

Com índices a partir de zero, os filhos de i estão em 2i + 1 e 2i + 2, quando essas posições existem. O pai de i > 0 está em (i − 1) // 2. A estrutura pode ser mantida dentro da própria lista.

### Exemplo autoral

Um max-heap possível para [4, 1, 3, 2] é [4, 2, 3, 1]. O 4 domina os filhos 2 e 3; o 2 domina seu filho 1.

| Ação | Região heap após restauração | Região já ordenada |
| :--- | :--- | :--- |
| Construir | [4, 2, 3, 1] | Vazia |
| Trocar raiz com último e reduzir | [3, 2, 1] | [4] |
| Repetir | [2, 1] | [3, 4] |
| Repetir | [1] | [2, 3, 4] |

A lista final é [1, 2, 3, 4]. Após a troca, restaurar o heap exige comparar a nova raiz com os filhos e fazê-la descer enquanto necessário. Essa operação é frequentemente chamada sift-down ou heapify, conforme a convenção usada.

### Custo

Construção bottom-up custa O(n). As extrações e restaurações custam O(n log n) no total. O pior caso é O(n log n), com O(1) de memória auxiliar se a restauração for iterativa. A versão convencional não é estável.

### Evite confusão de nomes

O heap como estrutura de dados não é a mesma coisa que a área de memória chamada heap. A coincidência do termo não significa que Heap Sort dependa de uma área especial de alocação.

## 24 • Counting Sort e Radix Sort

Pergunta inicial: é possível ordenar sem comparar cada chave diretamente com outra?

### Counting Sort: contar frequências

Para chaves inteiras em uma faixa pequena, conte quantas vezes cada valor aparece. A versão estável para registros calcula posições acumuladas e distribui os registros em um vetor de saída. Com n itens e faixa de tamanho k, tempo O(n + k) e espaço O(n + k) nessa versão. [S29]

Exemplo numérico autoral: [2, 1, 2, 0]. Contagens: zero aparece uma vez, um aparece uma vez e dois aparece duas vezes. A reconstrução dos valores produz [0, 1, 2, 2]. Para preservar registros completos e sua ordem em empates, use a distribuição estável, não apenas reconstrução dos números.

Se houver cinco itens com valores entre zero e um bilhão, reservar contadores para toda a faixa é pouco conveniente. Chaves negativas exigem adaptação, como deslocamento pelo menor valor.

### Radix Sort: ordenar por posições

Na variante LSD, ordene primeiro pelo dígito menos significativo e avance para os mais significativos. Cada passagem deve preservar a ordem dos itens com o mesmo dígito; isso mantém o trabalho feito nas posições anteriores. Counting Sort estável pode ser usado nas passagens. [S30]

| Etapa do exemplo | Sequência |
| :--- | :--- |
| Entrada | [21, 13, 12, 23] |
| Após ordenar estavelmente pelas unidades | [21, 12, 13, 23] |
| Após ordenar estavelmente pelas dezenas | [12, 13, 21, 23] |

Com d dígitos e base b, essa versão pode custar O(d(n + b)), com O(n + b) de espaço auxiliar. Números de tamanhos diferentes precisam de uma representação coerente, como zeros à esquerda para inteiros não negativos.

### Por que isso não contradiz o limite das comparações?

Algoritmos baseados somente em comparações têm limite inferior de pior caso Ω(n log n) no modelo geral de chaves distintas. Counting e Radix exploram estrutura adicional das chaves. Seu custo depende também da faixa ou quantidade de dígitos; não são soluções lineares universais para qualquer dado.

## 25 • Comparação dos algoritmos

As linhas descrevem versões usuais sobre arrays. “Memória” significa espaço auxiliar, e as ressalvas abaixo fazem parte da tabela. n é o número de itens; k, a faixa de chaves; d, o número de dígitos; b, a base.

| Algoritmo | Melhor | Médio usual | Pior | Memória | Estável? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Bubble com parada | O(n) | O(n²) | O(n²) | O(1) | Sim* |
| Selection por troca | O(n²) | O(n²) | O(n²) | O(1) | Não |
| Insertion | O(n) | O(n²) | O(n²) | O(1) | Sim* |
| Merge tradicional | O(n log n) | O(n log n) | O(n log n) | O(n) | Sim* |
| Quick in-place | O(n log n) | O(n log n) | O(n²) | Pilha** | Não |
| Heap convencional | O(n log n)*** | O(n log n) | O(n log n) | O(1) | Não |
| Counting estável | O(n + k) | O(n + k) | O(n + k) | O(n + k) | Sim |
| Radix LSD estável | O(d(n+b)) | O(d(n+b)) | O(d(n+b)) | O(n+b) | Sim |

* Bubble e Insertion devem preservar empates; Merge deve preferir a esquerda no empate. ** Quick: pilha O(log n) equilibrada e O(n) no pior caso da recursão simples. *** É um limite superior; comportamentos melhores com chaves iguais e implementações específicas são possíveis. Para chaves distintas, a análise usual do Heap é Θ(n log n).

### Critérios de escolha

- Lista pequena ou quase ordenada: Insertion pode ser adequado.
- Estabilidade e limite previsível de tempo: Merge é uma alternativa, se houver memória.
- Garantia O(n log n) e baixo espaço auxiliar: Heap é uma alternativa convencional.
- Partições eficientes e bom comportamento médio: Quick é frequente, com cuidados para o pior caso.
- Inteiros de faixa pequena: considere Counting.
- Chaves com dígitos bem definidos: considere Radix.

Estas são orientações conceituais, não resultados de benchmark. Bubble é especialmente útil para aprender comparação, troca e invariantes. Em aplicações reais, comece pela função de ordenação da biblioteca e só substitua com motivo e medição. Bases das estratégias: [S22–S30].

## 26 • Ordenação em Python e validação

Pergunta inicial: quando usar o algoritmo escrito por você e quando usar a biblioteca?

Para aprender, implemente e acompanhe o procedimento. Para uma aplicação comum, as funções da linguagem evitam reinventar uma operação delicada. Em Python, sorted cria uma nova lista; list.sort altera a própria lista e retorna None. A ordenação é estável e aceita key e reverse. [S31]

```python
valores = [5, 1, 4, 2]
nova_lista = sorted(valores)
# valores continua [5, 1, 4, 2]
# nova_lista fica [1, 2, 4, 5]

valores.sort()
# valores agora está ordenada
# Não use: valores = valores.sort()
```

### Ordenar registros

```python
produtos = [
    {"nome": "Cabo", "preco": 20},
    {"nome": "Adaptador", "preco": 10},
]
por_preco = sorted(produtos, key=lambda p: p["preco"])
```

A chave extrai o atributo usado na comparação. Em empates, a estabilidade preserva a ordem anterior. Uma chave composta, como preço e nome, estabelece um segundo critério; isso é diferente de simplesmente preservar a posição original.

### Casos de teste essenciais

| Entrada | Propriedade a observar |
| :--- | :--- |
| [] | Não falhar e retornar vazio |
| [7] | Preservar o único elemento |
| [1, 2, 3] | Manter uma entrada ordenada |
| [3, 2, 1] | Corrigir inversões |
| [2, 1, 2] | Preservar duplicatas |
| [0, -2, 5] | Tratar negativos quando o contrato permitir |

Para verificar estabilidade, use registros com mesma chave e identificadores distintos. Números repetidos sem identidade não permitem observar qual registro veio primeiro. Compare também a entrada antes e depois: o contrato prometia modificá-la ou preservá-la?

## 27 • Exercícios: métodos e fluxo

Responda com suas palavras antes de consultar o gabarito. Os dados são fictícios.

### Scrum

1. Explique a diferença entre Product Owner, Scrum Master e Developers. Quem escolhe como realizar tecnicamente o trabalho?

2. Relacione Product Backlog, Sprint Backlog e Incremento aos seus compromissos. Crie um exemplo de Sprint Goal para um CRUD.

3. Uma Daily dura 45 minutos porque cada pessoa relata todos os detalhes ao gerente. O que você mudaria e por quê?

4. Uma equipe usa a Review para discutir apenas conflitos internos e a Retrospective para demonstrar o produto ao cliente. Qual confusão ocorreu?

5. Um item atende à demonstração planejada, mas não passou nas verificações previstas na Definition of Done. Pode ser tratado como parte pronta do incremento?

### Kanban e abordagens

6. Desenvolvimento tem limite 2 e dois itens; validação tem limite 1 e um item bloqueado. O backlog contém outros dez pedidos. Explique uma ação que respeite as políticas e melhore o fluxo.

7. Um item foi solicitado no dia 2, iniciado no dia 5 e concluído no dia 11. Calcule lead time e cycle time conforme as fronteiras usadas neste guia. Outro item iniciado no dia 8 segue aberto no dia 12: qual sua idade?

8. Foram concluídos 12 itens em um intervalo de seis dias. Qual o throughput médio? Isso garante que cada item levou meio dia?

9. Explique, com exemplos diferentes, uma mudança incremental, uma melhoria iterativa e uma investigação típica de abordagem em espiral.

10. Uma equipe tem requisitos incertos e precisa de feedback frequente; outra tem muitos chamados chegando diariamente. Sugira práticas para cada situação e cite uma limitação. Não é necessário escolher uma única abordagem exclusiva.

### Como conferir a resposta

Uma resposta forte nomeia o conceito, aplica ao cenário e explica o efeito esperado. Evite justificar apenas com “é mais rápido”, “é moderno” ou “é melhor”.

## 28 • Exercícios: algoritmos de ordenação

Use ordem crescente. Anote estados intermediários, não apenas o resultado final.

### Rastreamento

11. Execute Bubble com região ativa diminuindo em [4, 3, 2, 1]. Mostre as passagens e conte comparações de elementos e trocas.

12. Em [1, 2, 3, 4], quantas comparações faz o Bubble com parada antecipada? E a versão que executa todas as passagens sem essa parada?

13. Aplique Selection por troca em [2A, 2B, 1X], comparando apenas o número. O resultado preserva a ordem dos dois registros de valor 2?

14. Execute Insertion em [3, 1, 2]. Mostre a lista após inserir cada chave e conte deslocamentos de elementos anteriores.

15. Intercale [2, 6, 9] e [1, 3, 7]. Liste as escolhas e conte comparações entre candidatos de listas diferentes.

16. Use a partição de Lomuto com último elemento como pivô em [4, 2, 5, 1, 3]. Qual lista resulta da primeira partição? Ela já está completamente ordenada?

### Escolha e correção

17. Se uma entrada quase ordenada tiver poucos elementos, por que Insertion pode ser uma alternativa simples? Qual é seu pior caso?

18. Uma saída [1, 2] foi produzida a partir de [2, 1, 2]. Está ordenada; isso prova que a implementação está correta? Explique.

19. Compare Counting para cem mil inteiros entre 0 e 9 e para cinco inteiros entre 0 e um bilhão. Qual característica muda a decisão?

20. Execute Radix LSD estável em [21, 13, 12, 23]. Mostre as passagens por unidades e dezenas. Explique por que a estabilidade das passagens importa.

### Desafio adicional, sem solução pronta

Implemente Bubble e Merge a partir do raciocínio. Defina se a entrada será alterada, teste os casos do capítulo 26 e só depois compare com os apêndices. Tente explicar cada índice antes de executar o programa.

## 29 • Gabarito: métodos e fluxo

### 1 e 2 — Responsabilidade e artefatos

PO responde por valor e Product Backlog; Scrum Master ajuda a estabelecer Scrum e aumentar efetividade; Developers criam o incremento e planejam como realizar o trabalho. Backlog do produto se liga a Product Goal; backlog da Sprint, a Sprint Goal; incremento, a Definition of Done. Meta possível: “permitir cadastrar e recuperar produtos válidos no estoque”.

### 3, 4 e 5 — Eventos e qualidade

A Daily deve focar o progresso dos Developers rumo à meta e adaptar o plano em 15 minutos. Detalhes longos podem ser discutidos depois com as pessoas necessárias. A Review inspeciona resultado e contexto com interessados; a Retrospective melhora a forma de trabalhar. Se a Definition of Done não foi atendida, o item não integra o incremento pronto, mesmo que uma demonstração tenha funcionado.

### 6 — WIP e bloqueio

Investigue e ajude a remover a causa do bloqueio, colabore com validação e evite iniciar outro item além dos limites. Acordar uma mudança explícita de política é diferente de ignorá-la silenciosamente. Mover o item para uma coluna “bloqueado” não elimina seu WIP.

### 7 e 8 — Cálculos

Lead time = 11 − 2 = 9 dias. Cycle time = 11 − 5 = 6 dias. Idade do item aberto = 12 − 8 = 4 dias. Throughput = 12/6 = 2 itens por dia. Essa taxa de saída não determina quanto tempo cada item permaneceu no sistema; vários podem ter trabalhado em paralelo ou esperado dias antes da conclusão.

### 9 — Diferentes formas de evolução

Incremental: adicionar consulta ao cadastro existente. Iterativa: simplificar o formulário após observar erros de uso. Espiral: investigar primeiro a viabilidade de uma integração com maior risco, usando uma prova de conceito para orientar o próximo compromisso de trabalho.

### 10 — Escolher pelo contexto

Para requisitos incertos, ciclos curtos, demonstração de capacidades utilizáveis e feedback podem ajudar; Scrum pode estruturar esse trabalho. Para chamados variáveis, políticas de entrada, WIP e métricas podem ajudar; Kanban pode organizar o fluxo. Limitações possíveis: baixa disponibilidade de usuários para feedback e dependências externas que mantêm itens bloqueados. O nome da abordagem não remove essas dificuldades sozinho.

## 30 • Gabarito: ordenação e análise

### 11 e 12 — Bubble

[4, 3, 2, 1] passa para [3, 2, 1, 4], depois [2, 1, 3, 4], depois [1, 2, 3, 4]. Comparações: 3 + 2 + 1 = 6. Trocas: também 6. Em [1, 2, 3, 4], a versão com parada faz 3 comparações e encerra; sem parada, faz 6 nas passagens previstas.

### 13 e 14 — Selection e Insertion

Selection troca 1X com 2A, produzindo [1X, 2B, 2A]; a ordem dos iguais mudou, logo essa execução não é estável. Insertion: inserir 1 gera [1, 3, 2], com um deslocamento; inserir 2 gera [1, 2, 3], com outro. Total: dois deslocamentos de elementos anteriores, sem contar a escrita de cada chave.

### 15 — Intercalação

Escolhas: 1, 2, 3, 6, 7; depois copie 9. São cinco comparações entre listas: (2,1), (2,3), (6,3), (6,7), (9,7). Resultado [1, 2, 3, 6, 7, 9].

### 16 e 17 — Quick e Insertion

A partição resulta em [2, 1, 3, 4, 5]. O pivô 3 está fixado nessa variante, mas [2, 1] ainda precisa ser ordenada. Insertion tem estrutura simples e pouco deslocamento quando existem poucas inversões; seu pior caso é O(n²), como em uma sequência inversa de valores distintos.

### 18 e 19 — Correção e faixa

A saída perdeu uma ocorrência de 2; ordenação exige preservar elementos e multiplicidades. Counting aproveita a faixa pequena 0–9, pois k = 10. Para 0–1.000.000.000, k = 1.000.000.001: a estrutura de contagens pode ser desproporcional a n = 5.

### 20 — Radix

Unidades: [21, 12, 13, 23]. Dezenas, preservando empates: [12, 13, 21, 23]. Se a segunda passagem inverter arbitrariamente os elementos com mesma dezena, pode destruir a ordenação por unidades obtida antes.

### Verificação pessoal

Se você acertou o resultado, mas não consegue explicar a passagem, repita com outra lista. A meta é compreender o procedimento e seus limites, não decorar uma sequência específica.

## 31 • Referência em Python: Bubble Sort

Consulte depois de tentar sua implementação. O contrato desta função é ordenar a lista recebida, modificando-a, e retornar a mesma lista. As entradas são sequências mutáveis de valores comparáveis entre si.

```python
def bubble_sort(valores):
    n = len(valores)
    for fim in range(n - 1, 0, -1):
        houve_troca = False
        for j in range(fim):
            if valores[j] > valores[j + 1]:
                valores[j], valores[j + 1] = (
                    valores[j + 1], valores[j]
                )
                houve_troca = True
        if not houve_troca:
            break
    return valores
```

### Leia os controles com calma

fim é o último índice da região ativa. range(fim) produz j de zero a fim−1, permitindo acessar j+1 sem ultrapassar o limite. Depois da passagem, fim diminui, porque um maior valor já está na posição final dessa região.

houve_troca começa falso a cada passagem. Uma troca o torna verdadeiro. O teste de encerramento fica fora do laço interno: só é válido concluir que não houve trocas depois de percorrer todos os pares previstos.

### Preservar a entrada, quando necessário

```python
entrada = [5, 1, 4, 2, 8]
resultado = bubble_sort(entrada.copy())
assert resultado == [1, 2, 4, 5, 8]
assert entrada == [5, 1, 4, 2, 8]
```

A cópia protege entrada, mas usa O(n) de espaço adicional no código chamador. Isso não altera a análise de O(1) auxiliar do algoritmo in-place isolado; altera a memória total da operação com cópia.

### Verificações importantes

Lista vazia e lista unitária não entram no laço externo e são devolvidas corretamente. A comparação estrita evita trocar iguais. Não se trata de um algoritmo otimizado para grandes aplicações; sua clareza ajuda a estudar índices, laços, invariantes e custo.

## 32 • Referência em Python: Merge Sort

Esta versão retorna uma nova lista e preserva a entrada. O exemplo privilegia leitura, usando fatias e uma lista de saída. A comparação pressupõe valores compatíveis.

```python
def merge_sort(valores):
    if len(valores) <= 1:
        return valores.copy()

    meio = len(valores) // 2
    esquerda = merge_sort(valores[:meio])
    direita = merge_sort(valores[meio:])
    saida = []
    i = j = 0

    while i < len(esquerda) and j < len(direita):
        if esquerda[i] <= direita[j]:
            saida.append(esquerda[i])
            i += 1
        else:
            saida.append(direita[j])
            j += 1

    saida.extend(esquerda[i:])
    saida.extend(direita[j:])
    return saida
```

### Entenda antes de memorizar

O caso base devolve uma cópia da lista vazia ou unitária. As fatias diminuem o problema. As chamadas recursivas devolvem metades ordenadas. O while consome uma posição por vez; os dois extend copiam os restos, sendo um deles vazio quando o laço termina.

O operador <= escolhe a esquerda nos empates, preservando estabilidade. Substituí-lo por < mudaria esse desempate.

### Custos desta implementação

Tempo O(n log n), incluindo as cópias por nível. Espaço auxiliar de pico O(n), além da pilha O(log n). O volume acumulado de alocações ao longo da execução não é a mesma coisa que a memória simultaneamente ocupada. Há outras versões que reutilizam um buffer, mas isso exige outro desenho de implementação.

```python
entrada = [8, 3, 5, 1]
assert merge_sort(entrada) == [1, 3, 5, 8]
assert entrada == [8, 3, 5, 1]
```

## 33 • Roteiro de estudo e checklist

### Sete sessões de aproximadamente uma hora

1. Leia capítulos 1 a 4. Explique incremental, iterativo, cascata, V e espiral com um exemplo próprio.

2. Estude capítulos 5 a 8. Escreva uma meta de Sprint, três itens e um exemplo de critério de pronto.

3. Estude capítulos 9 a 13. Desenhe um quadro, defina WIP e calcule as métricas de três itens fictícios.

4. Estude capítulos 14 a 19. Faça Bubble, Selection e Insertion no papel usando a mesma lista.

5. Estude capítulos 20 a 23. Explique recursão, intercalação, partição e propriedade de heap.

6. Estude capítulos 24 a 26. Compare custos e crie casos de teste. Tente implementar os algoritmos antes dos apêndices.

7. Resolva capítulos 27 e 28 sem consulta. Corrija, registre o motivo de cada erro e repita apenas os pontos frágeis.

### Checklist de domínio

- Consigo separar responsabilidade de PO, Scrum Master e Developers.
- Distingo Review de Retrospective e aceitação de item de Definition of Done.
- Sei que quadro visual e Kanban não são automaticamente a mesma coisa.
- Calculo cycle time, idade, WIP e throughput com fronteiras declaradas.
- Consigo justificar uma abordagem pelo contexto, sem prometer resultado garantido.
- Executo cada passo de Bubble, Selection, Insertion e Merge.
- Entendo que partição de Quick não ordena imediatamente todas as partes.
- Sei explicar estabilidade, memória auxiliar e melhor/médio/pior caso.
- Verifico preservação de elementos e duplicatas, além da ordem final.

### Limites do material

Os exemplos são autorais e fictícios. As fontes oficiais e técnicas foram consultadas em 25/10/2026. Para Scrum, a base é o Scrum Guide 2020; para Kanban, o guia de maio de 2025. Terminologia de curso pode variar, especialmente na classificação dos modelos.

Os códigos são referências didáticas, não mudanças no SmartDesk. A ementa e o formato da avaliação não foram fornecidos. As referências a projetos servem para aproximar os conceitos dos estudos.

## 34 • Referências: fundamentos e Scrum

As referências numeradas identificam a base conceitual. Explicações, cenários, exercícios, códigos e rastreamentos foram redigidos para este guia. Não se trata de reprodução integral dos documentos.

| Código | Referência e assunto |
| :--- | :--- |
| S1 | [Manifesto Ágil, versão em português](https://agilemanifesto.org/iso/ptbr/manifesto.html) — valores e prioridades |
| S2 | [Agile Alliance: Iterative Development](https://agilealliance.org/glossary/iterative-development/) — desenvolvimento iterativo |
| S3 | [Agile Alliance: Incremental Development](https://agilealliance.org/glossary/incremental-development/) — desenvolvimento incremental |
| S4 | [OpenStax: Software Engineering Process](https://openstax.org/books/introduction-computer-science/pages/9-2-software-engineering-process) — ciclo de vida e modelos |
| S5 | [CMU/SEI: Spiral Development](https://www.sei.cmu.edu/library/spiral-development-experience-principles-and-refinements-spiral-development-workshop-february-9-2000/) — redução de riscos |
| S6 | [Schwaber e Sutherland: Scrum Guide 2020](https://scrumguides.org/scrum-guide.html) — definição do framework |
| S7 | [Scrum.org: Product Owner](https://www.scrum.org/resources/what-is-a-product-owner) — responsabilidade por valor |
| S8 | [Scrum.org: Scrum Master](https://www.scrum.org/resources/what-is-a-scrum-master) — efetividade e prática do Scrum |
| S9 | [Scrum.org: Product Backlog](https://www.scrum.org/resources/what-is-a-product-backlog) — ordenação e refinamento |
| S10 | [Scrum.org: Sprint Backlog](https://www.scrum.org/resources/what-is-a-sprint-backlog) — meta e plano |
| S11 | [Scrum.org: Increment](https://www.scrum.org/resources/what-is-an-increment) — usabilidade e conclusão |

### Como aprofundar

Consulte o documento original para a definição normativa do Scrum. Para uma situação de prova, diferencie o que o guia exige de uma prática complementar, como usar pontos ou um formato específico de história.

Acesso às fontes: 25 de outubro de 2026. Links clicáveis na versão digital do PDF.

## 35 • Referências: eventos, fluxo e engenharia

| Código | Referência e assunto |
| :--- | :--- |
| S12 | [Scrum.org: Sprint](https://www.scrum.org/resources/what-is-a-sprint-in-scrum) — duração, meta e adaptação |
| S13 | [Scrum.org: Sprint Planning](https://www.scrum.org/resources/what-is-sprint-planning) — propósito e planejamento |
| S14 | [Scrum.org: Daily Scrum](https://www.scrum.org/resources/what-is-a-daily-scrum) — inspeção diária |
| S15 | [Scrum.org: Sprint Review](https://www.scrum.org/resources/what-is-a-sprint-review) — resultado e feedback |
| S16 | [Scrum.org: Sprint Retrospective](https://www.scrum.org/resources/what-is-a-sprint-retrospective) — melhoria do trabalho |
| S17 | [The Kanban Guide, maio de 2025](https://kanbanguides.org/the-kanban-guide/) — fluxo, políticas e WIP |
| S18 | [ProKanban: The Basic Metrics of Flow](https://prokanban.org/blog/the-kanban-pocket-guide-chapter-6-the-basic-metrics-of-flow) — métricas de fluxo |
| S19 | [Agile Alliance: Extreme Programming](https://agilealliance.org/glossary/xp/) — práticas XP |
| S20 | [Lean Enterprise Institute: Lean Thinking and Practice](https://www.lean.org/lexicon-terms/lean-thinking-and-practice/) — valor, fluxo e melhoria |
| S21 | [Microsoft Learn: What is DevOps?](https://learn.microsoft.com/en-us/devops/what-is-devops) — colaboração e ciclo de entrega |

### Como usar as fontes sem decorar slogans

Ao ler uma prática, pergunte: qual problema ela procura resolver, qual informação torna visível e que ação permite tomar? Ao estudar uma métrica, registre unidade, início e fim. Ao analisar uma reunião, descreva seu propósito e o resultado que deveria produzir.

Acesso às fontes: 25 de outubro de 2026. As interpretações de escolha de abordagem são didáticas; não constituem promessa de desempenho para uma equipe real.

## 36 • Referências: algoritmos e Python

| Código | Referência e assunto |
| :--- | :--- |
| S22 | [NIST DADS: Sort](https://xlinux.nist.gov/dads/HTML/sort.html) — problema da ordenação |
| S23 | [NIST DADS: Bubble Sort](https://xlinux.nist.gov/dads/HTML/bubblesort.html) — troca de vizinhos |
| S24 | [NIST DADS: Selection Sort](https://xlinux.nist.gov/dads/HTML/selectionSort.html) — seleção do menor |
| S25 | [NIST DADS: Insertion Sort](https://xlinux.nist.gov/dads/HTML/insertionSort.html) — inserção em prefixo ordenado |
| S26 | [NIST DADS: Merge Sort](https://xlinux.nist.gov/dads/HTML/mergesort.html) — divisão e intercalação |
| S27 | [NIST DADS: Quicksort](https://xlinux.nist.gov/dads/HTML/quicksort.html) — pivô e partição |
| S28 | [NIST DADS: Heapsort](https://xlinux.nist.gov/dads/HTML/heapSort.html) — estrutura heap e extração |
| S29 | [NIST DADS: Counting Sort](https://xlinux.nist.gov/dads/HTML/countingsort.html) — contagens e distribuição |
| S30 | [NIST DADS: Radix Sort](https://xlinux.nist.gov/dads/HTML/radixsort.html) — ordenação por partes da chave |
| S31 | [Python: Sorting Techniques](https://docs.python.org/3/howto/sorting.html) — sorted, sort, key e estabilidade |

### Ler implementações com atenção

Um nome de algoritmo pode representar variantes. Confira regra de empate, escolha do pivô, condição de parada, uso de memória e contrato da função. Uma tabela resumida sem essas hipóteses pode induzir ao erro.

NIST DADS é o Dictionary of Algorithms and Data Structures. As contagens dos exemplos deste guia são específicas das versões descritas, não medições universais de todas as implementações possíveis.

Acesso às fontes: 25 de outubro de 2026.

<!-- DOCUMENTACAO: trecho abaixo nao faz parte da exportacao -->

## Registro editorial

- Fonte única: esta nota. Exportação: [Metodos-e-Algoritmos-de-Ordenacao.pdf](../../output/pdf/Metodos-e-Algoritmos-de-Ordenacao.pdf).
- Relacionadas: [[Guia-de-Estudos-ADS]], [[Índice]], [[Registro-de-Alteracoes]] e [[Testes-e-Validacao]].
- Conteúdo didático; nenhuma alteração na lógica de produção do projeto.
