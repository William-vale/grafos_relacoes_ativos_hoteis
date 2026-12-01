# Validação — Trabalho 1, Equipe 8

| Item do enunciado | Onde aparece |
|---|---|
| BFS, componentes e bipartição | Núcleo comum usado em Hotel e Ativos. |
| Partições e ciclo ímpar | Análises estruturais e exemplos P₄/C₃. |
| Retrocesso até 7×7 | Hotel, com animação e bateria de testes. |
| Hall e mudança por remoção de preferência | Experimentos do Hotel e Discussão visual. |
| Três limiares com dados fixos | Ativos: τ = 0,20; 0,40; 0,80. |
| Arestas, componentes, maior componente e bipartição | Tabela de comparação dos Ativos. |
| Respostas às três perguntas | Seção Discussão, com grafos e conclusões curtas. |
| Código, dados e instruções | `script.js`, CSV, gerador e README. |

## Testes executados

- `node --check script.js`: sintaxe válida.
- 14 verificações automatizadas passaram.
- P₄ foi classificado como bipartido; C₃ foi classificado como não bipartido e retornou ciclo ímpar válido.
- Hotel: solução possível, falha apesar de todos terem opção, remoção de preferência e limite 7×7.
- Dados: 250 observações; matrizes 8×8 e 10×10.
- Discussão: quatro demonstrações visuais renderizadas, incluindo contraexemplo de dependência e comparação de limiares.

## Observação

O enunciado também pede relatório técnico de 3 a 5 páginas e apresentação de 10 a 12 minutos. São entregas separadas do site.
