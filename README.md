# Escape Misterioso 🔍

Jogo **point-and-click** gamificado, feito inteiramente com **Vanilla JS** (HTML, CSS e JavaScript puros, sem frameworks ou bibliotecas).

## Como jogar

1. Abra o `index.html` no navegador (duplo clique).
2. Clique nos objetos visíveis da sala (planta, quadro, livro, relógio e lâmpada) para ganhar pontos e dicas.
3. Encontre os **3 itens escondidos** (🔑 Chave de Prata, 🗝️ Chave de Bronze e 💎 Cristal Mágico). Eles começam **invisíveis** — clique nas áreas certas para revelá-los e guardá-los na mochila.
4. Quando tiver os 3 itens, a porta 🚪 acende e pode ser aberta para vencer.
5. Use o botão **Dica** 💡 para revelar temporariamente a posição dos itens escondidos e **Reiniciar** ↺ para recomeçar.

## Mecânicas de gamificação

- **Pontuação ⭐** por cada interação.
- **XP e Níveis 🎖️**: a cada 100 XP você sobe de nível.
- **Inventário** de 4 slots (3 itens necessários + 1 extra).
- **Cronômetro ⏱️** com bônus de tempo na vitória.
- **Toasts** de feedback e tela de vitória com resumo final.

## Estrutura do projeto

```
index.html   Estrutura e HUD (nível, XP, pontos, timer, mochila, overlay)
style.css    Visual da sala, hotspots, animações e layout responsivo
script.js    Lógica do jogo: cena, itens, inventário, XP, timer e fim de jogo
```

## Tecnologias

- HTML5
- CSS3 (animações e gradientes, sem imagens externas)
- JavaScript (ES6, manipulação do DOM puro)

## Deploy da atividade

- **Escape Misterioso: ** https://senai-projeto-vanilla-mu.vercel.app/

---
Repositório de atividade da matéria de Front-End — Vanilla JS.
