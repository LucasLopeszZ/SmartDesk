---
tags: [smartdesk, agente, reparos, windows]
---

# Reparos no Windows

Ver também: [[Agente-Desktop]] · [[Modo-Offline]] · [[Testes-e-Validacao]] · [[Registro-de-Alteracoes]]

## Execução e diagnóstico

Revisão local de 2026-09-13. `agente/src/systemActions.js` executa PowerShell por argumentos codificados, sem cmd intermediário. Erros retornam a mensagem do Windows; a interface distingue falha da ação, resultado salvo e falha de gravação. Cada programa nativo tem seu código de saída conferido imediatamente. DISM aceita 3010 como conclusão que requer reinício; CHKDSK aceita 0 e 1. A saída final é preservada no resultado, limitada a 10.000 caracteres, em vez de mostrar apenas o início do relatório.

Reparos administrativos solicitam UAC. Recusa, ferramenta ausente, serviço desabilitado, erro do comando e tempo excedido não viram sucesso. Após timeout, o processo elevado pode continuar: o log temporário é preservado e o usuário deve verificar o Windows antes de repetir. O aplicativo não reinicia nem repete reparos automaticamente.

Os IDs antigos permanecem para compatibilidade com históricos e fila offline. O texto de uma ação descreve o comportamento atual, que pode ser consulta ou abertura de configuração.

## Catálogo revisado

| Ação / ID | Comportamento atual |
| --- | --- |
| `reiniciar` | Agenda reinício em 5 segundos; respeita a confirmação nativa do agente. |
| `atualizacao` | Abre Windows Update; instalação é escolhida pelo usuário. |
| `reparo-sistema` | SFC /scannow elevado; mostra diagnóstico retornado. |
| `correcao-imagem` | DISM RestoreHealth elevado; informa reinício quando necessário. |
| `info-sistema` | Consulta computador, plataforma, memória e processador. |
| `reiniciar-windows-update` | Reinicia wuauserv com elevação. |
| `gerenciar-inicializacao` | Abre configurações de inicialização. |
| `sincronizar-data-hora` | Inicia W32Time e solicita w32tm /resync com elevação. |
| `limpar-fila-impressao` | Enumera trabalhos e cancela com Remove-PrintJob; confere erros. |
| `reinstalar-driver-impressora` | Abre configurações para gerenciar drivers manualmente. Não reinstala automaticamente. |
| `testar-impressao` | Usa a impressora padrão da sessão; confere ReturnValue de PrintTestPage. Não força XPS. |
| `reiniciar-spooler` | Reinicia Spooler com elevação. |
| `definir-impressora-padrao` | Abre configurações para o usuário escolher a impressora. |
| `verificar-tinta-toner` | Consulta estado das impressoras; tinta/toner exigem aplicativo do fabricante. |
| `reiniciar-adaptador-rede` | Reinicia apenas adaptadores físicos ativos, com elevação. |
| `renovar-ip` | Solicita DHCP /renew elevado, sem liberar previamente o IP. |
| `limpar-dns` | Clear-DnsClientCache elevado. |
| `testar-conexao` | Verifica TCP 443 para www.microsoft.com; falha nesse destino não prova ausência total de internet. |
| `testar-velocidade` | Agora denominado teste de latência: média ICMP de até 3 respostas, sem medir Mbps. |
| `redefinir-rede` | Reseta Winsock e TCP/IP elevados; interrompe se uma etapa falhar e orienta reinício. |
| `verificar-firewall` | Lista perfis e estado do firewall; não testa antivírus ou regras específicas. |
| `verificar-espaco-disco` | Consulta tamanho e espaço livre de volumes fixos. |
| `verificar-erros-disco` | CHKDSK /scan no volume do Windows; não equivale a teste físico de todos os setores. |
| `otimizar-unidade` | Optimize-Volume elevado no volume do Windows. |
| `verificar-fragmentacao` | Optimize-Volume -Analyze elevado. |
| `detectar-unidades-externas` | Lista volumes classificados pelo Windows como removíveis; USB fixo pode não aparecer. |
| `compactar-arquivos-antigos` | Agora denominado listagem de arquivos antigos; lista até 20, sem compactar. |
| `limpeza-disco` | Abre cleanmgr para escolha manual. |
| `esvaziar-lixeira` | Solicita limpeza definitiva e propaga falhas do Windows. |
| `remover-temporarios` | Limpa somente itens antigos na pasta temporária configurada; detalhes abaixo. |
| `storage-sense` | Abre configurações, sem afirmar que o recurso foi ativado. |
| `listar-maiores-arquivos` | Lista os 10 maiores arquivos acessíveis do perfil atual. |
| `gerenciar-backup-nuvem` | Abre página do OneDrive; não envia nem configura backup. |
| `analisar-uso-por-tipo` | Agrupa arquivos acessíveis do perfil e soma bytes por extensão. |
| `auto-test-rapido` | Teste TCP de conexão, com resultado booleano conferido. |
| `auto-test-completo` | Agrega informações do sistema, espaço livre e conexão; mantém resultados parciais se uma consulta falhar. |

Consultas de arquivos ignoram pastas inacessíveis e informam essa limitação. Não equivalem a inventário completo de todos os discos.

## Limpeza de temporários

`agente/src/cleanTemporary.ps1` compara o caminho absoluto com a pasta temporária configurada. Recusa raiz do volume, perfil, diretório Windows e raízes redirecionadas. Só remove arquivos com mais de 24 horas e diretórios antigos que ficaram vazios. A pasta raiz permanece. Links/junctions são preservados, sem percorrer seus destinos. Cada remoção usa LiteralPath; não há exclusão recursiva com curingas. Falhas e arquivos em uso são contados, e uma limpeza parcial é registrada como falha com os detalhes.

## Causas corrigidas

- Barra perdida na string de TEMP transformava a limpeza em seleção de pastas com prefixo semelhante.
- `InformationLevel Low` é inválido; o diagnóstico agora usa Detailed e confere TcpTestSucceeded.
- Objetos CIM de impressão eram tratados como objetos com método Delete. A fila agora usa Get-PrintJob/Remove-PrintJob.
- Reparos administrativos de rede não pediam UAC.
- Retornos intermediários de comandos nativos podiam ser ignorados.
- Impressão e seleção de padrão estavam presas à impressora virtual XPS.
- Consultas/abertura de telas eram descritas como reinstalação, compactação ou medição já concluídas.

## Referências consultadas

- [Microsoft: Test-NetConnection](https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection?view=windowsserver2025-ps)
- [Microsoft: Remove-PrintJob](https://learn.microsoft.com/en-us/powershell/module/printmanagement/remove-printjob?view=windowsserver2025-ps)
- [Microsoft: PrintTestPage](https://learn.microsoft.com/en-us/windows/win32/cimwin32prov/printtestpage-method-in-class-win32-printer)
- [Microsoft: CHKDSK](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk)

## Limites de validação

Scripts analisados pelo parser do Windows PowerShell; fluxos nativos testados com comandos substitutos. A limpeza foi executada somente contra arquivos fictícios em pasta isolada, incluindo vizinho com prefixo parecido, arquivo recente e junction. Reparos reais, UAC, periféricos e instalador ainda precisam de validação no equipamento de destino. Não houve deploy nem alteração de dados do banco de produção.
