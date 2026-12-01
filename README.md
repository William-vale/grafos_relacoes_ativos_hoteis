# Grafos de relações — Equipe 8

Trabalho 1 · ECO0046 — Algoritmos em Grafos · 2026.2

Site didático com dois estudos de caso: atribuição de quartos e correlação entre ativos. A seção **Discussão** responde às três perguntas do enunciado com grafos práticos e inclui uma demonstração extra sobre o limiar τ.

## Arquivos

- `index.html`, `style.css`: interface e visualizações.
- `script.js`: BFS, componentes, bipartição, ciclo ímpar, Hall, retrocesso e correlações.
- `dados_simulados.csv`: 250 observações fixas de 10 ativos simulados.
- `gerar_dados.js`: recria a base com semente fixa.
- `VALIDACAO.md`: requisitos atendidos e testes.

## Executar

Na pasta do projeto, rode: `python -m http.server 8000` e abra `http://localhost:8000`. O servidor local é necessário para carregar o CSV.

## Ideias centrais

- **Hotel:** busca exaustiva com retrocesso até 7×7; condição de Hall e exemplos antes/depois de remover preferência.
- **Ativos:** correlação de Pearson em dados fixos; comparação de τ = 0,20, 0,40 e 0,80.
- **Núcleo comum:** BFS calcula componentes e partições; se não houver bipartição, retorna ciclo ímpar.
- **Discussão:** exemplos visuais explicam bipartição versus atribuição, Hall, dependência sem correlação e monotonicidade das componentes.

Os dados são simulados. O grafo não constitui previsão de retorno nem recomendação de investimento.
