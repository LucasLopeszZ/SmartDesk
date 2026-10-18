---
tags: [smartdesk, implantacao, tcc]
---

# Plano de Implantação do Sistema SmartDesk

Versão 1.2 — 22 de setembro de 2026

## Objetivo e escopo

Planejar os recursos técnicos, logísticos e humanos necessários para colocar o SmartDesk em operação no cliente, assegurando continuidade dos atendimentos, integridade dos dados e capacitação dos usuários. O sistema reúne chamados, chat entre usuários e técnicos, históricos e procedimentos assistidos no Windows.

O portal já foi publicado no Render; a atualização visual foi confirmada em 20/09/2026. A implantação no cliente envolve homologação, configuração, carga inicial, instalação dos agentes e treinamento. Estar publicado não comprova prontidão para operação empresarial.

Premissas de planejamento: pequeno cliente com 10 estações Windows, 2 técnicos, até 10 acessos simultâneos e até 1.000 registros legados. Esses números não são limites comprovados do sistema e devem ser confirmados no levantamento. O cronograma de 48 horas começa após a preparação. Hardware, SLA, custos e esforço são propostas; não representam medições ou contratos existentes.

## 1. Especificação de infraestrutura

### Hospedagem e justificativa

| Componente | Local | Papel |
| --- | --- | --- |
| Frontend HTML/CSS/JavaScript | Servido pelo Flask no Render | Login e painéis web |
| API Flask e Socket.IO | Render com Gunicorn | Autenticação, chamados, históricos e chat |
| PostgreSQL | Neon | Dados centrais persistentes |
| Agente Electron | Windows do cliente | Diagnósticos, reparos assistidos e fila offline |
| SQLite | Backend local de desenvolvimento | Base local e eventual origem da migração |

Render e Neon aproveitam a arquitetura existente, reduzem a administração de servidores e mantêm os dados separados do processo da aplicação. Frontend e API compartilham a mesma origem. O navegador não executa comandos Windows: essa tarefa cabe ao agente instalado.

O agente atual guarda a fila offline em arquivo criptografado por safeStorage, não em SQLite. O cliente não instala PostgreSQL nas estações.

O plano gratuito atual é adequado à demonstração acadêmica. Para operação do cliente, propõe-se contratar recursos sem suspensão por inatividade e recuperação de banco compatível com a necessidade acordada. O Render informa que serviços gratuitos suspendem após 15 minutos sem tráfego e recomenda não utilizá-los em produção. Não houve contratação nesta entrega. Fonte: [Render — Deploy for Free](https://render.com/docs/free), consultada em 21/09/2026.

### Requisitos iniciais propostos

| Recurso | Referência para o piloto |
| --- | --- |
| Estação com agente | Windows 11 x64, CPU de 2 núcleos, 4 GB RAM, 2 GB de disco livre |
| Estação recomendada | 8 GB RAM e SSD para convivência com outros aplicativos |
| Navegador | Versão atualizada, JavaScript e armazenamento habilitados; resolução de 1366 × 768 |
| Internet da unidade | Referência de 10 Mbps download e 2 Mbps upload disponíveis ao piloto |
| Rede | DNS funcional, saída HTTPS/443 e chat permitido pelo proxy/firewall |
| Aplicação em nuvem | Ponto de partida de 1 vCPU e 1 GB RAM, sujeito à oferta contratada e teste de carga |
| Armazenamento do banco | Estimativa inicial de 1 GB, acompanhando crescimento e conexões |

Esses valores são hipóteses de dimensionamento, não resultados de benchmark nem garantia de ausência de lentidão. Homologar com a rede e a carga do cliente. Meta proposta: 95% das operações comuns em até 3 segundos, com serviço aquecido, excluindo reparos demorados. Medir CPU, RAM, erros e latência antes da expansão. Validar instalador em máquina limpa e periféricos reais. Ações que necessitem elevação exigem autorização do responsável.

### Versões e ambiente

| Tecnologia | Referência conferida | Necessidade |
| --- | --- | --- |
| Python | 3.12.10 no render.yaml | Backend |
| Flask | 3.1.3 | Backend |
| SQLAlchemy | 2.0.52 | Backend |
| psycopg / psycopg-binary | 3.3.5 | Driver PostgreSQL do backend |
| Gunicorn | 26.2.0 | Servidor Linux |
| PostgreSQL | 18, conforme registro do ambiente Neon; reconfirmar no inventário | Banco gerenciado |
| Node.js | v24.21.0 disponível no computador de desenvolvimento nesta elaboração | Preparação e build do agente |
| Electron | 44.0.0 no package.json | Runtime incorporado ao instalador |
| Electron Forge | Faixa ^7.11.2; resoluções no package-lock.json | Empacotamento |

Usar requirements.txt e package-lock.json para reproduzir dependências. O usuário final não precisa instalar Node.js, npm ou Python para usar o agente empacotado. Ferramentas nativas do Windows e drivers dos dispositivos devem estar funcionais; não existe driver próprio do SmartDesk.

O backend recebe DATABASE_URL e JWT_SECRET_KEY por ambiente protegido. A configuração atual usa um worker Gunicorn e 20 threads. Expansão para múltiplos processos exige revisão do chat e do estado compartilhado, não apenas aumento do número de workers.

## 2. Instalação e rollout

### Método e responsabilidades

Adotar instalação limpa do agente e implantação gradual: homologação, piloto em 2 estações e expansão às outras 8. Migrar dados somente quando houver legado aprovado. Atualizar o portal existente não deve recriar ou esvaziar seu banco.

| Papel | Responsabilidade |
| --- | --- |
| Líder da implantação | Planejar janela, registrar evidências e decidir avanço/retorno com o cliente |
| Desenvolvedor/administrador | Configurar aplicação, banco, backup e publicação |
| Técnico de suporte | Instalar estações, testar e capacitar usuários |
| Representante do cliente | Aprovar dados, acesso, janela e aceite |

Pessoas podem acumular funções no TCC, mas cada responsabilidade precisa de um titular.

### Preparação e automação

Antes de H0: inventariar estações/rede; identificar origem dos dados; definir responsáveis; preparar homologação isolada; ensaiar backup/restauração; revisar e testar a versão candidata. Registrar commit exato e instalador correspondente. O código web publicado não comprova distribuição das mudanças locais do Electron.

Git e render.yaml apoiam o versionamento e a configuração do servidor. Electron Forge gera o instalador Squirrel win32/x64 por npm ci e npm run make na pasta agente. Conferir o resultado em máquina limpa; registrar versão e checksum e distribuir por canal controlado. Assinatura digital permanece item a avaliar antes da distribuição ampla.

O script backend/migrate_to_neon.py e o lançador Migrar-para-Neon.cmd apoiam a migração compatível. Publicação no Render permanece manual: enviar ao GitHub não atualiza automaticamente o site. Distribuição nas estações e aceite são assistidos; não se pressupõe atualização automática do agente ou pipeline completo.

### Cronograma fundamentado em referências acadêmicas

Esta programação adapta práticas de projetos acadêmicos de engenharia de software ao estágio atual do SmartDesk. Não é um cronograma oficial do SENAI nem reproduz os prazos das instituições citadas. As durações são estimativas para o piloto de 10 estações; devem ser revistas após levantamento. Todas as atividades abaixo estão planejadas, não declaradas executadas.

A disciplina 15-413 da Carnegie Mellon organiza projetos com cliente real por marcos e artefatos de requisitos, arquitetura e testes, concluindo com software, documentação e reflexão sobre o trabalho [1]. Neste plano, isso fundamenta entregas concretas e revisões de aprovação.

O estudo de Magro e Nunes sobre implantação de gestão administrativa na UFSC examina o processo de adoção e comunicação entre envolvidos [2]. É um estudo de contexto e riscos, não um modelo de sucesso a copiar. Sua contribuição aqui é reforçar participação do cliente e avaliação da adoção, além da instalação técnica.

A orientação do Software Engineering Institute sobre acompanhamento de planos relaciona marcos, revisões, entregáveis e critérios de aceite à avaliação do progresso [3]. Neste cronograma, uma tarefa termina quando sua evidência é aprovada, não apenas quando o prazo termina.

### Visão geral e esforço

D0 representa o dia útil aprovado para a implantação. D-10 a D-1 são os dez dias úteis anteriores; D+3 a D+7 são o terceiro ao sétimo dia útil contado a partir de D0. D+1 é o primeiro dia útil seguinte a D0; não se reinicia a contagem após H48. Escolher D0 de modo que as 48 horas não atravessem fim de semana ou feriado. Datas de calendário serão preenchidas quando o cliente confirmar disponibilidade. Propõe-se uma equipe de três executores: A, desenvolvimento e infraestrutura; B, instalação e treinamento; C, coordenação, documentação e conferência das evidências. A associação desses papéis aos integrantes da capa será acordada antes de D0, sem presumir disponibilidade individual. Cliente e orientador participam das revisões, sem dedicação integral. Horas-pessoa abaixo incluem a equipe executora, não o tempo dos participantes treinados.

| ID | Período | Atividade | Responsável | Dependência | Entrega e condição de conclusão | Esforço |
| --- | --- | --- | --- | --- | --- | ---: |
| C1 | D-10 a D-9 | Confirmar escopo, estações, usuários, dados e critérios de aceite | A+B+C e cliente | Nenhuma | Inventário e escopo aprovados: M1 | 4 h |
| C2 | D-8 a D-7 | Preparar homologação, ambiente e segredos | A | C1 | Ambiente isolado, acesso e conexão validados | 6 h |
| C3 | D-6 | Ensaiar backup e restauração | A | C2 | Base restaurada em destino separado e relatório conferido | 4 h |
| C4 | D-5 | Preparar dados compatíveis e ensaiar migração | A | C3 | Contagens, vínculos e exceções conciliados | 4 h |
| C5 | D-4 a D-3 | Homologar versão candidata e instalador | A+B | C2 e C4 | Roteiro essencial aprovado em 2 estações de teste: M2 | 6 h |
| C6 | D-2 a D-1 | Adaptar guia existente, confirmar agenda e decisão de liberação | A+C e cliente | C5 | Guia, roteiro, contatos e autorização para H0: M3 | 2 h |
| C7 | D0 a D+2, janela H0–H48 | Executar carga final, publicação, piloto, treinamento e expansão | A+B+C e cliente | M3 | Marcos G1 a G4 aprovados, conforme tabela de 48 h | 14 h |
| C8 | D+3 a D+7 | Acompanhar uso, revisar incidentes e finalizar entrega acadêmica | A+C e cliente | G4 | Relatório, pendências com responsável e aceite final: M4 | 4 h |
| R | Conforme necessidade | Reserva para correções e repetição de verificações afetadas | A+B | Risco concretizado | Consumo justificado no registro de mudanças | 11 h |
| | | **Total: 44 h planejadas + 11 h de reserva** | | | | **55 h** |

Na janela C7, as 14 horas-pessoa correspondem a 2 h da migração final, 8 h de publicação/piloto/expansão e 4 h de treinamento. Isso mantém o orçamento da seção 6. Preparar um importador novo ou corrigir defeitos extensos exige reestimativa; não é atividade automaticamente absorvida pela reserva.

Sequência que condiciona o avanço: C1 → C2 → C3 → C4 → C5 → C6 → C7 → C8. Parte da redação pode ocorrer em paralelo, mas não substitui a aprovação dos pré-requisitos. Trata-se de uma sequência de dependências proposta, não de caminho crítico calculado por software de planejamento.

### Janela detalhada das primeiras 48 horas

Exemplo de organização: H0 às 8h de um dia útil, com o dia seguinte também útil. H0–H48 é tempo decorrido, não 48 horas de trabalho contínuo. A implantação só começa com a preparação concluída. Os esforços são somas das horas trabalhadas por A e B; acompanhamento passivo não equivale a plantão ativo. Reserva não está distribuída nesta tabela.

| Intervalo | Ação | Responsável | Evidência/critério de saída | Horas-pessoa |
| --- | --- | --- | --- | ---: |
| H0–H1 | Abrir janela, confirmar versão e suspender gravações da origem afetada | A e cliente | Checklist aprovado, responsável e retorno disponíveis | 1 h |
| H1–H3 | Backup final e carga compatível ou cadastro inicial, com reconciliação | A | Backup identificado, contagens/vínculos corretos; **G1: dados liberados** | 2 h |
| H3–H4 | Publicar versão e conferir portal, API, logo e autenticação | A | Commit ativo identificado e roteiro básico aprovado | 1 h |
| H4–H6 | Instalar piloto nas 2 estações e executar roteiro essencial | B | Login, chamado, chat e ciclo offline aprovados; **G2: piloto liberado** | 2 h |
| H6–H8 | Oficina de usuários em ambiente de treinamento | B | Participantes concluem abertura e acompanhamento de chamado | 2 h |
| H8–H10 | Capacitar técnicos em triagem, perfis e contingência | B | Técnicos executam roteiro e conhecem canal alternativo | 2 h |
| H10–H24 | Observação do piloto sem expansão noturna | Verificador automático configurado em C2; alertas para A e C | Guardar eventos; C revisa em H24; sem resposta noturna garantida | 0 h ativas previstas |
| H24–H27 | Revisar piloto e instalar as outras 8 estações em lotes | B, com revisão de C | Somente avançar sem falha crítica; inventário atualizado; **G3: expansão concluída** | 3 h |
| H27–H48 | Uso controlado e observação; revisão final dentro do horário combinado | A+C e cliente na revisão | Conferir pendências, filas e incidentes; **G4: aceite operacional provisório registrado até H48** | 1 h ativa prevista |
| | **Total da janela** | | | **14 h** |

A previsão de 3 horas para 8 estações pressupõe distribuição preparada e instalações simples, sem deslocamentos relevantes. O ensaio C5 deve confirmar essa produtividade; caso contrário, ampliar janela e esforço antes de H0. Caso a carga final exceda 2 horas, a janela também deve ser replanejada. Treinamento pode usar chamados fictícios em homologação, sem poluir produção.

### Memória de cálculo e limites das estimativas

As 55 horas-pessoa são uma linha de base inicial: 44 horas de execução e 11 horas de reserva de 25%. Não são medições históricas. Quando duas pessoas participam simultaneamente, suas horas são somadas; adicionar C não transforma uma hora de reunião de três pessoas em uma hora-pessoa. As atividades compartilhadas abaixo devem ser repartidas entre os papéis dentro do orçamento, e não executadas integralmente por todos.

| Pacote | Composição proposta do esforço | Total |
| --- | --- | ---: |
| C1 | Entrevista/inventário 2 h + escopo e critérios 2 h | 4 h |
| C2 | Ambiente/segredos 4 h + conexão, monitoramento e alertas 2 h | 6 h |
| C3 | Backup 1 h + restauração isolada 2 h + conferência 1 h | 4 h |
| C4 | Saneamento de dados compatíveis 2 h + ensaio e comparação 2 h | 4 h |
| C5 | Build 1 h + teste em duas estações 3 h + revisão/evidências 2 h | 6 h |
| C6 | Adaptação de guia existente 1 h + agenda/checklist de liberação 1 h | 2 h |
| C7 | Carga final 2 h + publicação/piloto/expansão 8 h + treinamento 4 h | 14 h |
| C8 | Revisões de incidentes 2 h + consolidação e aceite 2 h | 4 h |

Para H24-H27, reservar 30 minutos-pessoa para revisão do piloto por C e 150 minutos-pessoa para B instalar/verificar oito estações: cerca de 19 minutos por estação. Esse ritmo é otimista e só será mantido se C5 comprovar sua viabilidade. Preparação de máquinas, downloads e permissões precisam estar resolvidos. Falha no ensaio exige reestimativa antes de H0, não redução dos testes.

Em C2, selecionar e configurar um verificador externo de HTTPS/health a cada cinco minutos, histórico de resultados e alertas para A e C. A escolha da ferramenta e seu custo são pendências de configuração. Não criar tráfego artificial para contornar as limitações do plano gratuito; a operação do cliente pressupõe hospedagem adequada. Falha do monitor deve entrar no checklist. A revisão ativa de H24 integra as três horas-pessoa previstas; a observação noturna não inclui plantão.

As quatro horas de C8 correspondem a acompanhamento pontual em cinco dias úteis, não suporte integral. Incidentes reais consomem reserva ou demandam orçamento de sustentação. Produção de manuais extensos, vídeos, importador de Excel e correções relevantes não cabe automaticamente nessa estimativa.

### Marcos de aprovação e decisão de retorno

| Marco | Quem aprova | Condição objetiva |
| --- | --- | --- |
| M1 — escopo | Cliente e líder | Quantidade de estações, dados e fluxos de aceite definidos |
| M2 — homologação | A+B, com conferência de C e representante do cliente | Todos os casos essenciais aprovados e nenhuma falha crítica aberta |
| M3 — autorização | Cliente e líder | Backup/restauração ensaiados; versão identificada; agenda, materiais e canal alternativo prontos |
| G1 — dados | A e representante do cliente | Nenhuma divergência não explicada de contagem, vínculo ou conteúdo |
| G2 — piloto | B e representante do cliente | Duas estações executam fluxos essenciais sem falha crítica |
| G3 — expansão | B | Dez estações conferidas ou exceções formalmente aceitas sem afetar funções essenciais |
| G4 — aceite provisório | Cliente e líder | Operação liberada com evidências e responsáveis pela sustentação |
| M4 — encerramento | Cliente; orientador na avaliação acadêmica | Relatório final, evidências, pendências e lições aprendidas entregues |

Casos essenciais: login de usuário/técnico; isolamento de dados; criação/consulta/atualização autorizada de chamado; chat entre contas; diagnóstico seguro; reinício offline e sincronização sem duplicação; conferência dos dados migrados quando aplicável. A demonstração no navegador não substitui teste do agente instalado.

Falha crítica inclui perda de dados, acesso indevido, impossibilidade generalizada de login ou bloqueio de abertura/atendimento de chamados. Suspender o próximo marco, registrar a falha, aplicar o plano de contingência da seção 6 e revalidar o que foi afetado. O prazo não autoriza ignorar o critério de aprovação.

### Controle acadêmico e evidências

Registrar por atividade: planejado, em andamento, bloqueado ou concluído; início/fim reais; horas consumidas; responsável; link para evidência; aprovação e desvios. Revisar o planejamento ao final de cada etapa e diariamente durante a janela. Evidências incluem checklist, versão, resultado dos testes, conciliação anonimizada, lista de treinamento e termo de aceite. Não incluir senhas nem dados pessoais de produção no relatório acadêmico.

Indicadores: entregas aprovadas/previstas; horas reais/planejadas; casos essenciais aprovados/total; quantidade de falhas por severidade; estações homologadas/10; participantes que concluíram exercício/participantes presentes. O encerramento acadêmico inclui análise dos desvios, não apenas indicação de tarefas concluídas.

## 3. Engenharia de migração de dados

### Ferramenta existente e limites

O migrador existente transfere SQLite para PostgreSQL vazio, cria backup consistente, verifica integridade e relacionamentos, preserva IDs/hashes, compara conteúdo e contagens e ajusta sequências. A transferência usa transação e recusa destino ocupado. Não faz mesclagem. Sua existência não comprova execução real de migração.

Para Excel ou papel, levantar, digitalizar, limpar e converter dados para CSV em homologação. Não existe importador genérico pronto: desenvolver/adaptar essa etapa e estimar esforço adicional. Não executar o migrador contra a base online já ocupada.

### Mapeamento proposto

| Origem | Destino | Tratamento |
| --- | --- | --- |
| Nome/e-mail | usuarios.nome/email | Nome obrigatório; resolver duplicatas; e-mail único |
| Tipo de acesso | usuarios.papel | usuario ou tecnico, com autorização para técnico |
| Identificação do PC | usuarios.maquina | Padronizar hostname conhecido |
| Assunto/relato | chamados.titulo/descricao | Título até 200 caracteres; preservar descrição relevante |
| Área do problema | chamados.categoria | hardware, impressora, rede ou sistema; revisar exceções |
| Situação | chamados.status | pendente, andamento ou resolvido conforme regra aprovada |
| Solicitante/datas | usuario_id, criado_em, atualizado_em | Resolver vínculos; converter datas com fuso definido |

Manter correspondência de IDs antigos/novos em arquivo controlado fora do Git. Não inventar autores, datas ou resultados. Campos sem equivalente devem ter tratamento aprovado ou permanecer no arquivo legado restrito. Não importar senhas de planilhas; emitir credenciais individuais por processo controlado, sem presumir redefinição automática. Preservação de hashes se aplica ao caminho suportado entre bases do próprio SmartDesk.

### Segurança e backup

Congelar gravações, gerar backup consistente e registrar data, versão e checksum antes da carga. Se houver destino existente, copiá-lo também antes de manutenção. Guardar cópia criptografada fora do servidor e restringir acesso. Ensaiar restauração em banco separado antes do Go-Live.

Política proposta: backup diário e antes de cada implantação, retenção de 30 dias e teste mensal de restauração. Metas iniciais: RPO de 24 horas (perda máxima desde o último backup) e RTO operacional proposto de 4 horas dentro da cobertura de suporte (recuperação), condicionado a ensaio e recursos contratados. O relógio começa na detecção registrada durante a cobertura; fora dela, começa na próxima abertura. Assim, não se promete recuperação em 4 horas corridas nem atendimento 24 × 7. Na mudança, o backup final deve refletir a origem congelada. Conferir recuperação nativa e retenção efetivas do plano Neon; não presumir proteção automática.

### Validação

Conciliar contagens por tabela/status, vínculos, campos obrigatórios e unicidade. No script existente, exigir comparação integral e conclusão da transação sem erro. Para dados transformados, documentar inclusões/exclusões e conferir 10% de cada categoria, no mínimo 10 registros quando disponíveis, além de todos os chamados abertos e acessos técnicos. Testar login e isolamento por perfil. Divergência impede liberação. O representante do cliente aprova a reconciliação, sem anexar credenciais às evidências.

## 4. Parametrização e regras de negócio

### Três parâmetros existentes sem modificar código

| Parâmetro | Quem configura e onde | Efeito |
| --- | --- | --- |
| DATABASE_URL | Administrador, ambiente protegido do backend | Destino PostgreSQL; exige validar e reiniciar/publicar |
| JWT_SECRET_KEY | Administrador, segredo do backend | Assinatura de tokens; troca exige novos logins |
| SMARTDESK_API_URL | Técnico, ambiente Windows antes de abrir o agente | Endpoint HTTPS terminado em /api |

São parâmetros de implantação, não campos de uma tela administrativa do usuário. SMARTDESK_APP_URL é alternativa para a origem; SMARTDESK_API_URL tem precedência. Os papéis existentes são usuario e tecnico; cadastro é feito por técnico. Logo, categorias e duração do token não têm parametrização administrativa completa nesta versão.

### Adequação ao requisito de parametrização do cliente

Os três parâmetros anteriores são configurações técnicas, não regras de negócio ajustáveis pelo usuário. Portanto, esta versão atende apenas parcialmente a esse aspecto da avaliação. Não se deve apresentar a troca de chave JWT como personalização comercial.

Como evolução proposta, validar com o cliente três parâmetros: prazos de atendimento por prioridade; identidade visual da organização; categorias de chamados. Nenhum desses três é declarado configurável por tela na versão atual. Sua implementação deve prever perfil autorizado, validação de valores, histórico das mudanças e efeito sobre registros já existentes. Essa evolução está fora do escopo e das 55 horas da implantação, salvo nova aprovação e estimativa.

### Integrações

O agente usa a API própria por HTTPS. Socket.IO liga chat e backend. Neon fornece PostgreSQL via psycopg. Não foram identificadas integrações de negócio com Google Maps, ViaCEP ou pagamentos no escopo analisado. Notificações por e-mail continuam pendentes. Na mesma origem, não ampliar CORS; se necessário, autorizar apenas origens específicas. Nunca distribuir segredo JWT ou conexão de banco no frontend/agente.

## 5. Plano de capacitação

### Sumário do manual do usuário

1. Finalidade e canais de atendimento.
2. Login, credenciais e saída segura.
3. Abertura de chamado e classificação.
4. Acompanhamento de status e chat.
5. Diagnósticos e confirmação de ações no Windows.
6. Histórico e interpretação dos resultados.
7. Uso offline, limitações e sincronização.
8. Dúvidas frequentes e contato de contingência.

### Sumário do manual técnico

1. Arquitetura, inventário e requisitos.
2. Ambiente, versões e gestão de segredos.
3. Publicação e atualização do portal.
4. Geração, instalação e atualização do agente.
5. Contas, perfis e atendimento.
6. Migração e reconciliação.
7. Backup, restauração e retorno de versão.
8. Monitoramento, logs e escalonamento.
9. Segurança e gestão de mudanças.
10. Homologação e aceite.

Esses sumários orientam a produção dos manuais finais; não representam manuais já entregues. Reutilizar as notas técnicas do cofre como fonte única.

### Primeiro dia

Oficina de 2 horas: apresentação/acesso (20 min), chamados (30 min), chat/histórico (20 min), agente/offline (30 min) e exercício/dúvidas (20 min). Cada participante abre e acompanha chamado fictício em homologação. Técnicos recebem 2 horas adicionais sobre triagem, perfis e contingência. Acompanhar primeiras utilizações lado a lado; registrar presença, conclusão do exercício e dificuldades. Adaptar um guia rápido de uma página a partir da documentação existente. A produção de três vídeos curtos é melhoria posterior, fora das 55 horas-pessoa; requer estimativa e aprovação próprias. Reorientar participantes que não concluírem o fluxo.

## 6. Gestão empreendedora

### Riscos e contingência

| Risco | Probabilidade/impacto estimados | Prevenção e resposta |
| --- | --- | --- |
| Suspensão/lentidão do plano gratuito | Alta/alto | Contratar capacidade adequada e homologar desempenho |
| Falha de internet | Média/alto | Testar rede; usar fila offline para recursos suportados e canal alternativo; portal/chat exigem conexão |
| Dados perdidos ou duplicados | Média/alto | Backup, ensaio, transação e reconciliação; bloquear liberação divergente |
| Instalador/reparo incompatível | Média/alto | Piloto em Windows real; interromper função afetada; não repetir automaticamente ação de resultado desconhecido |
| Acesso/perfil incorreto | Média/alto | Testar contas e autorização; corrigir antes da expansão |
| Versão ou frontend antigo | Média/médio | Conferir commit ativo e recursos publicados; publicar manualmente e atualizar cache |
| Baixa adesão | Média/médio | Oficina, guia e referência interna |
| Banco/provedor indisponível | Baixa/alto | Monitorar, escalar e executar recuperação ensaiada |

Probabilidades são avaliações qualitativas, não estatísticas medidas.

Retorno: falha crítica de acesso, inconsistência de dados ou interrupção persistente dos fluxos essenciais exige suspender expansão e gravações afetadas. Preservar logs e estado com falha. Para defeito da aplicação, republicar versão anterior compatível com o esquema. Para dados, restaurar primeiro em base separada e conciliar registros posteriores ao backup; substituir destino somente após autorização do cliente. Não sobrescrever chamados novos ou apagar filas offline. Manter registro provisório dos atendimentos se a recuperação ultrapassar a janela; conciliar posteriormente.

### Suporte e sustentação

Canal principal: chamado no SmartDesk. Na queda, e-mail corporativo e telefone/WhatsApp de suporte definidos na entrega; contatos ainda precisam ser designados. O canal alternativo deve ser independente do SmartDesk.

Cobertura proposta: dias úteis das 8h às 18h, horário do cliente. Plantão depende de contratação. SLA é proposta operacional; não é contrato vigente nem controle automático implementado.

| Prioridade | Exemplo | Primeira resposta | Meta de recuperação/contingência |
| --- | --- | --- | --- |
| P1 crítica | Todos sem acesso ou suspeita de perda de dados | 30 min de cobertura | 4 h de cobertura, condicionadas ao diagnóstico/provedor |
| P2 alta | Função essencial afetando parte da equipe | 2 h de cobertura | 1 dia útil |
| P3 normal | Falha isolada com alternativa | 4 h de cobertura | 3 dias úteis |
| P4 melhoria | Ajuste visual ou evolução | 1 dia útil | Planejamento em 5 dias úteis; entrega negociada |

Para este plano, um dia útil de suporte equivale a 10 horas de cobertura, das 8h às 18h; feriados locais não contam. Os prazos começam no recebimento do incidente durante a cobertura, ou na próxima abertura. Dependência de provedor deve ser registrada e comunicada: a meta não equivale a garantia de solução externa. Resposta não significa resolução. Atualizar P1 a cada hora de cobertura. Escalonar suporte → desenvolvedor → provedor, mantendo responsável pelo cliente. Registrar prazos manualmente enquanto controle de SLA não estiver implementado. Propor monitoramento a cada 5 minutos e revisão semanal de erros, conexão e consumo; configurar antes da operação. /health sozinho não comprova todos os fluxos; complementar com verificação funcional controlada.

### Viabilidade e horas-pessoa

| Atividade | Esforço |
| --- | ---: |
| Levantamento e planejamento | 4 h |
| Ambientes e segurança | 6 h |
| Backup e ensaio de restauração | 4 h |
| Preparação/migração de dados compatíveis | 6 h |
| Empacotamento e homologação | 6 h |
| Publicação, piloto e expansão | 8 h |
| Materiais e treinamento | 6 h |
| Acompanhamento, aceite e documentação | 4 h |
| Subtotal | 44 h |
| Reserva de 25% | 11 h |
| **Total** | **55 horas-pessoa** |

Com três pessoas, distribuir as 55 horas-pessoa pela preparação de dez dias úteis, janela de implantação de 48 horas e acompanhamento até D+7, conforme seção 2. A duração de calendário inclui disponibilidade do cliente, revisões e observação; não equivale a dedicação integral. Não há previsão de plantão contínuo. Importador novo para Excel/papel, saneamento extenso, compra de equipamentos, assinatura digital e novas funções ficam fora da estimativa e exigem orçamento próprio.

Custo de implantação = 55 × valor acordado da hora + despesas aprovadas. Custo mensal = aplicação + banco/backup + monitoramento + suporte + domínio, se contratado. Cotar planos na contratação; não presumir produção gratuita. Benefício esperado: centralização, rastreabilidade e menor dispersão de atendimentos. Medir chamados, primeira resposta e reincidência após 30 dias para avaliar resultado, sem prometer economia ainda não medida.

## 7. Aceite e entregas

Liberar mediante: versão identificada; backup restaurável; dados reconciliados; contas individuais; login e isolamento por perfil; abertura/atualização de chamados; chat; diagnóstico seguro; reinício offline e sincronização sem duplicação; desempenho aprovado; treinamento concluído e canais/responsáveis definidos. Primeiro login do agente exige internet; chat e consultas ao servidor permanecem online.

Entregar instalador homologado, portal, inventário, manuais, evidências, procedimento de recuperação e termo de aceite. Não registrar senhas no termo ou Git. Pendências não críticas recebem responsável e prazo; falhas críticas impedem expansão.

## 8. Evidências e limites desta entrega

Fontes técnicas consultadas na elaboração inicial: render.yaml, backend/requirements.txt, backend/app/config.py, backend/app/models.py, backend/migrate_to_neon.py, agente/package.json e agente/src/config.js. Referências: [[Arquitetura]], [[Hospedagem-Render]], [[Agente-Desktop]], [[Modo-Offline]], [[Perfis-de-Acesso]], [[Seguranca]], [[Testes-e-Validacao]] e [[Registro-de-Alteracoes]].

Realizado nesta entrega: análise documental/código, consulta da versão local do Node, consulta à documentação oficial Render e revisão dos links e coerência do plano. Não executados: carga, migração real, restauração, instalação no cliente e treinamento. Notas históricas podem conter pendências superadas; considerar a data das evidências. Este documento não altera a aplicação, os dados ou a infraestrutura.

Para consulta das notas internas, acessar a pasta docs/vault do projeto. O repositório de referência é https://github.com/LucasLopeszZ/SmartDesk. As notas desta revisão são locais e seu envio ao repositório deve ser conferido antes da entrega; o endereço público não comprova que contém a versão 1.2. Para uma avaliação autossuficiente, entregar junto do PDF a nota Plano-de-Implantacao.md e as evidências efetivamente disponíveis, sem segredos. O commit a286615 identifica a publicação web registrada em 20/09/2026; não identifica todas as alterações locais do agente nem esta revisão documental.

O detalhamento da execução deve identificar teste, versão, data, resultado e responsável. Nesta revisão foram conferidos coerência, esforço e apresentação do documento; não foram repetidos testes da aplicação. A aprovação acadêmica e a autorização operacional do cliente são decisões distintas.

## 9. Referências

[1] CARNEGIE MELLON UNIVERSITY. *15-413 Introduction to Software Engineering*. Programa de disciplina com projeto capstone, seção Project. Disponível em: https://www.cs.cmu.edu/~aldrich/courses/413/. Acesso em: 21 set. 2026. Referência de organização pedagógica; não norma vigente do SENAI.

[2] MAGRO, Ricardo João; NUNES, Rogério da Silva. *Avaliação da implantação do sistema de gestão administrativa na Universidade Federal de Santa Catarina segundo a administração central da instituição*. Artigo disponível no Repositório Institucional da UFSC: https://repositorio.ufsc.br/bitstream/handle/123456789/201742/103_00157.pdf?sequence=1. Acesso em: 21 set. 2026.

[3] SOFTWARE ENGINEERING INSTITUTE. *Agile Metrics: Assessing Progress to Plans*. Carnegie Mellon University. Disponível em: https://sei.cmu.edu/blog/agile-metrics-assessing-progress-to-plans/. Acesso em: 21 set. 2026. Orientação técnica institucional complementar às referências acadêmicas.


[4] RENDER. *Deploy for Free*. Disponível em: https://render.com/docs/free. Consulta registrada na elaboração: 21 set. 2026. As condições comerciais devem ser reconfirmadas na contratação.
