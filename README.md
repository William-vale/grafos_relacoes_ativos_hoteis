# Grafos de relações: compatibilidade e correlação

Projeto da Equipe 8 para ECO0046 — Algoritmos em Grafos (Trabalho 1, 2026.2).

O site apresenta dois estudos de caso conectados pelo mesmo núcleo estrutural: busca em largura (BFS), componentes conexas, teste de bipartição e reconstrução de um ciclo ímpar quando o grafo não é bipartido.

## Arquivos

- `index.html`: estrutura das três áreas do site (Hotel, Ativos e Discussão).
- `script.js`: BFS comum, teste de bipartição, ciclo ímpar, busca com retrocesso, teste da condição de Hall, cálculo da matriz de correlação e interações.
- `style.css`: apresentação visual e responsividade.
- `dados_simulados.csv`: 250 observações simuladas de retornos para 10 ativos. A página usa os mesmos valores ao comparar todos os limiares.
- `gerar_dados.js`: gerador reproduzível da base (semente fixa `202611`).
- `.github/workflows/static.yml`: publicação estática pelo GitHub Pages a cada atualização da branch `main`.

## Executar localmente

É necessário servir a pasta por HTTP para que o navegador consiga carregar `dados_simulados.csv` com `fetch`. Para recriar a base, execute `node gerar_dados.js` na pasta do projeto.

1. Instale Python 3, se ainda não estiver instalado.
2. Abra um terminal na pasta do projeto.
3. Execute `python -m http.server 8000`.
4. Abra `http://localhost:8000` no navegador.

Também é possível publicar no GitHub Pages. O workflow em `.github/workflows/static.yml` publica os arquivos da raiz do repositório.

## Núcleo algorítmico comum

A função `analyzeUndirectedGraph(A)` recebe uma lista de adjacência de um grafo simples não direcionado e executa BFS em cada componente ainda não visitada.

- Cada componente recebe uma raiz e uma cor inicial.
- Cada vizinho ainda não visitado recebe a cor oposta à do vértice atual.
- Uma aresta cujas pontas têm a mesma cor caracteriza conflito de bipartição. Os pais da árvore BFS são usados para reconstruir um ciclo ímpar testemunha.
- O algoritmo devolve as componentes, as duas partições, o resultado do teste de bipartição e o ciclo ímpar, quando existe.

Complexidade: O(V + E) em tempo e O(V) de memória auxiliar, além da lista de adjacência recebida.

O Hotel transforma casais e quartos em vértices de um mesmo grafo bipartido. Ativos usa vértices correspondentes aos ativos e arestas definidas pelo limiar de correlação. Ambos chamam a mesma função estrutural.

## Hotel: atribuição por retrocesso

A função `traceAssignment()` percorre os casais em ordem. Para cada casal, tenta os quartos aceitáveis que ainda estão livres. Se uma escolha leva a um ramo sem solução, desfaz a reserva e tenta a próxima opção.

A função `hallViolation()` enumera os subconjuntos não vazios de casais e verifica se algum S possui menos vizinhos do que elementos, isto é, se `|N(S)| < |S|`. Uma violação prova que a atribuição completa é impossível. Quando não há violação, o teorema de Hall garante uma atribuição completa no grafo bipartido.

O limite interativo é de 7 casais e 7 quartos, conforme o enunciado. A busca tem custo fatorial no pior caso, O(n!), e não foi projetada para instâncias arbitrariamente grandes. A pilha recursiva usa O(n) espaço; guardar todos os eventos para a animação pode consumir O(n!) espaço no pior caso.

Experimentos incluídos: instância viável, instância em que todos os casais têm pelo menos uma opção mas a atribuição falha, e um par antes/depois em que a remoção de C1–Q2 muda uma instância de viável para inviável.

## Ativos: dados e correlação

`dados_simulados.csv` contém 250 observações de retornos simulados para BANCO1, BANCO2, BANCO3, ENERG1, ENERG2, VAREJ1, VAREJ2, OURO, ENERG3 e TECNO1. A base foi gerada com semente fixa `202611`, usando fatores aleatórios comuns e específicos por setor mais ruído idiossincrático. Não são dados de mercado reais nem uma recomendação financeira.

A página calcula a correlação de Pearson entre as colunas do CSV. Uma aresta não direcionada aparece quando `ρ(i,j) ≥ τ`, com `0 ≤ τ ≤ 1`. O usuário pode examinar 8 ou 10 ativos. O limiar muda o grafo, mas não altera as observações nem a matriz de correlação.

A tabela compara explicitamente τ = 0,20; 0,40; e 0,80, mostrando arestas, componentes conexas, maior componente e bipartição. O site também inclui uma varredura de τ e dois pequenos grafos manuais: o caminho P4 (bipartido) e o triângulo C3 (não bipartido, com ciclo ímpar).

Para τ₂ > τ₁, o conjunto de arestas de τ₂ é subconjunto do de τ₁. Aumentar τ remove ou mantém arestas; não pode unir componentes antes desconectadas. Portanto, o número de componentes conexas não pode diminuir: só pode permanecer igual ou aumentar.

A ausência de aresta significa apenas que a correlação amostral direta ficou abaixo do limiar; não prova independência. O grafo não garante retornos, não mede sozinho o risco de uma carteira e não recomenda investimentos.

## Respostas às questões de discussão

As três questões de discussão do enunciado estão respondidas na área “Discussão” do site. A área também apresenta a justificativa matemática para a monotonicidade do número de componentes quando τ aumenta.

## Escopo e limites

O projeto não implementa Método Húngaro, algoritmo geral de emparelhamento máximo, otimização de carteiras, recomendação de investimentos, pontes ou articulações. Esses itens não são exigidos pelo enunciado.
