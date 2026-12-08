# Guerra Civil do Multiverso — Demo SNES (Ato 1: Universo Sesc)

RPG de ação épico em 2D com estética de Super Nintendo (SNES) e perspectiva **Top-Down 3/4** inspirada em *The Legend of Zelda: A Link to the Past* e *Chrono Trigger*, desenvolvido em **JavaScript + Phaser 3** com resolução nativa **320x240** (proporção 4:3) e filtro `pixelArt: true`.

---

## Status do Desenvolvimento

- [x] **Parte 1 — Estrutura Base e Menus**
- [x] **Prólogo ("O Último Dia no Sesc") + Capítulo 1 ("O Fragmento")** *(Atual — Roteiro completo, 8 áreas do Sesc, Minigames D20 & Futebol, Setores Bloco A / Biblioteca / Quadra, Missões Secundárias e Chefe em 3 Fases)*
- [ ] Capítulo 2 — O Grimório (Marcelo Vitor)
- [ ] Capítulo 3 — A Fé do Seminarista (Marcelo Alves)
- [ ] Capítulo 4 — O Mago e o Arquiteto (Andrey)
- [ ] Capítulo 5 — A Primeira Batalha & O Colecionador

---

## Estrutura de Pastas

```
/GuerraCivilMultiverso
├── /assets
│   ├── /fonts       # Fonte bitmap pixelada 8x8 com suporte PT-BR (snes_font.png/.xml)
│   ├── /sounds      # 18 efeitos sonoros chiptune 16-bit (.wav)
│   ├── /sprites     # Spritesheets Top-Down 32x32, retratos, inimigos, chefe 48x48 e Dragaozinho 64x32
│   └── /tilesets    # Camadas de nuvens e tileset Top-Down 16x16 expandido do Sesc
├── /src
│   ├── index.html   # Página HTML5 do jogo
│   ├── main.js      # Configuração Phaser 3 (320x240, pixelArt: true)
│   ├── /data        # Paleta SNES, heróis, controles, roteiro oficial Cap. 1, NPCs e 8 mapas do Sesc
│   ├── /entities    # BaseCharacter, PlayerTopDown e Cap1Enemies (Inimigos, Chefe e Aliados IA)
│   ├── /scenes      # Boot, Title, CharacterSelect, Controls e SescExploreScene
│   └── /systems     # SaveSystem, AudioSystem, GamepadSystem, UIBuilder, DialogSystem, CutsceneSystem, Minigames e Cap1QuestController
├── package.json
└── README.md
```

---

## Como Executar (Porta 8070)

```bash
cd GuerraCivilMultiverso
npm start
```

Depois abra no navegador: **http://localhost:8070/src/**

---

## Controles (Teclado e Controle Xbox 360)

| Ação | Teclado | Controle Xbox 360 |
| --- | --- | --- |
| Mover 8 Direções / Navegar | `WASD` ou `Setas` | Analógico Esq. (`LS`) ou `D-Pad` |
| Correr (Exploração) | `Shift` | Botão `LB` |
| Interagir / Falar / Ponte / Aceitar | `E` ou `Enter` | Botão `A` |
| Combo 3 Golpes (Espada Desenhada) | `Z` | Botão `X` |
| Golpe Pesado / Lança Perfurante | `X` | Botão `Y` |
| Esquiva Rápida (i-frames) | `C` | Botão `B` |
| Escudo de Papel / Parry Perfeito | `V` | Botão `RB` |
| Poção de Cura / Isotônico | `1` / `2` | Gatilho `LT` / Botão `Back` |
| Ultimate (`Vai, Dragaozinho!`) | `R`, `Q + E` ou `Espaço` | Gatilho `RT` ou `LB + RB` |
| Menu de Pausa / Salvar | `Esc` | `Start` |
| Ligar / Desligar Som | `M` | — |

---

## O que testar no Prólogo e Capítulo 1

1. **Prólogo ("O Último Dia no Sesc"):**
   - **Cena 1 (História em Quadrinhos):** Abertura com 3 painéis e bilhete de tutorial.
   - **Exploração Viva:** 8 mapas conectados (`Pátio Central`, `Pátio Norte & Jardim`, `Área Coberta`, `Cantina`, `Quadra Poliesportiva`, `Vestiário`, `Corredores Bloco A` e `Biblioteca`) com NPCs aleatórios e objetos de humor.
   - **Amigos & Minigames:** **Marcelo Vitor** (Ipê Amarelo + Nota do Grimório), **Marcelo Alves** (Fonte), **Andrey** (Mesa de RPG com Minigame D20 opcional -> `Dado D20 da Sorte`) e **Vitor, Marcos e Felipe** (Quadra com Partida de Futebol 90s opcional -> `Isotônico` + `Medalha do Sesc`).
2. **Capítulo 1 ("O Fragmento"):**
   - **Ato I:** Cena 3 (`O Céu Se Parte`), despertar da Espada de Grafite e Luz e escaramuça contra **O Fragmento**.
   - **Ato II (3 Setores):** Bloco A com **Ponte de Rascunho** (`[E/A]`) e defesa cronometrada de 60s para **Marcelo Alves** (`Terço do Alves`); Biblioteca Distorcida com 3 páginas, Sentinelas com Parry e Jaula de Estática do **Andrey** (`Olho do Mestre`); Batalha em equipe com IA na Quadra.
   - **Ato III (Missões Secundárias):** *O Caderno Perdido* (3 páginas -> `Lança Perfurante`), *O Escudo de Papel Perfeito* com Felipe (`Contra-Ataque de Tinta`) e *Sombras do Passado* (3 Orbes de Memória -> `+25% Barra de Tinta`).
   - **Ato IV (Batalha Final):** Chefe **O Fragmento** em 3 fases dinâmicas no Pátio Central culminando no ataque **Vai, Dragaozinho!** e na **Cena 5**.
