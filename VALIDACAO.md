# Checklist de aderência ao Trabalho 1 — Equipe 8

| Requisito do enunciado | Implementação no site |
|---|---|
| BFS/DFS para componentes conexas | `analyzeUndirectedGraph()` é o núcleo comum usado no Hotel, Ativos e nos exemplos manuais. |
| Testar bipartição e exibir partições | O Hotel exibe as partições dos vértices C/Q; Ativos exibe as partições calculadas para cada τ. |
| Exibir ciclo ímpar quando não bipartido | O módulo Ativos mostra o ciclo ímpar reconstruído pelo BFS; o triângulo manual também mostra um certificado. |
| Usar o mesmo núcleo nos dois estudos | Ambos chamam `analyzeUndirectedGraph()`. |
| Busca exaustiva com retrocesso até 7×7 | Controles do Hotel limitados a sete casais e sete quartos; pseudocódigo, animação e tentativas apresentados. |
| Condições necessárias e contraexemplo | Exemplo em que todos os casais têm opção, mas dois dependem do mesmo quarto; verificação explícita de Hall. |
| Remoção de preferência altera viabilidade | Instâncias emparelhadas antes/depois de remover C1–Q2. |
| Correção e custo da busca | Explicação do invariante, completude da busca, custo fatorial e memória do histórico no site. |
| Três limiares crescentes com dados fixos | Tabela em τ = 0,20, 0,40 e 0,80; mesma base CSV e mesma matriz de Pearson. |
| Comparar arestas, componentes, maior componente e bipartição | Tabela comparativa e visualização recalculada no site. |
| Mostrar que o número de componentes não diminui com τ | Demonstração por inclusão de conjuntos de arestas, além do teste de monotonicidade. |
| Grafos pequenos bipartido e não bipartido | Caminho P4 e triângulo C3, com resultados que podem ser conferidos manualmente. |
| Responder às questões de discussão no próprio site | Nova seção “Discussão” com quatro perguntas e respostas. |
| Código, dados e README | `script.js`, `dados_simulados.csv`, `gerar_dados.js` e `README.md` incluídos. |

## Testes executados

- Sintaxe JavaScript verificada com `node --check`.
- Núcleo BFS: P4 classificado como bipartido e triângulo classificado como não bipartido, com ciclo ímpar válido.
- Hotel: instância viável, instância sem atribuição apesar de todos terem opção, antes/depois da remoção de preferência e limite 7×7.
- Ativos: CSV com 250 observações, matriz de correlação 8×8 e 10×10, e comparação de limiares.
- Teste de execução isolado com DOM simulado: 13 verificações passaram.

## Limite da entrega

O PDF também solicita um relatório técnico de 3 a 5 páginas e uma apresentação de 10 a 12 minutos. Esses são materiais separados do site; este pacote cobre a aplicação web, código, dados e README.
