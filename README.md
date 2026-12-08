# Guerra Civil do Multiverso — Demo SNES (Ato 1: Universo Sesc)

RPG de ação épico em 2D com estética de Super Nintendo (SNES) e perspectiva **Top-Down 3/4** inspirada em *The Legend of Zelda: A Link to the Past* e *Chrono Trigger*, desenvolvido em **JavaScript + Phaser 3** com resolução nativa **320x240** (proporção 4:3) e filtro `pixelArt: true`.

---

## Status do Desenvolvimento

- [x] **Parte 1 — Estrutura Base e Menus**
- [x] **Prólogo ("O Último Dia no Sesc") + Capítulo 1 ("O Fragmento")** *(Roteiro completo, 8 áreas do Sesc, Minigames D20 & Futebol, Setores Bloco A / Biblioteca / Quadra, Missões Secundárias e Chefe em 3 Fases)*
- [x] **Capítulo 2 — O Grimório (Marcelo Vitor)** *(Atual — Corredor do Bloco B com parallax em 4 camadas, Sala 04, Laboratório com feixes nos espelhos e ácido, Arquivo Morto com Reflexo Sombrio, 3 Missões Secundárias, Escolha de Sacrifício de Memória e Guardião do Grimório em 3 Fases)*
- [ ] Capítulo 3 — A Fé do Seminarista (Marcelo Alves)
- [ ] Capítulo 4 — O Mago e o Arquiteto (Andrey)
- [ ] Capítulo 5 — A Primeira Batalha & O Colecionador

---

## Estrutura de Pastas

```
/GuerraCivilMultiverso
├── /assets
│   ├── /fonts       # Fonte bitmap pixelada 8x8 com suporte PT-BR (snes_font.png/.xml)
│   ├── /sounds      # 26 efeitos sonoros chiptune 16-bit (.wav)
│   ├── /sprites     # Spritesheets Top-Down 32x32, retratos, inimigos, chefes 48x48 e efeitos Cap. 1 e Cap. 2
│   └── /tilesets    # Camadas de nuvens/parallax e tilesets Top-Down 16x16 (Sesc & Bloco B)
├── /src
│   ├── index.html   # Página HTML5 do jogo
│   ├── main.js      # Configuração Phaser 3 (320x240, pixelArt: true)
│   ├── /data        # Paleta SNES, heróis, controles, roteiros Cap. 1 & Cap. 2 e mapas
│   ├── /entities    # BaseCharacter, PlayerTopDown, PlayerVitor, Cap1Enemies e Cap2Enemies
│   ├── /scenes      # Boot, Title, CharacterSelect, Controls, SescExploreScene e Cap2GrimorioScene
│   └── /systems     # SaveSystem, AudioSystem, GamepadSystem, UIBuilder, DialogSystem, CutsceneSystems e QuestControllers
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
| Poção de Cura / Isotônico / Drenar Vida | `1` / `2` / `F` | Gatilho `LT` / `Back` |
| Ultimate (`Dragaozinho` / `Pacto Supremo`) | `R`, `Q + E` ou `Espaço` | Gatilho `RT` ou `LB + RB` |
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

---

## O que testar no Capítulo 2 ("O Grimório")

1. **Acesso Direto ou Sequencial:** Em **Novo Jogo**, selecione **Marcelo Vitor** (desbloqueado!) ou conclua o Capítulo 1 e clique em **IR PARA CAP. 2 — O GRIMÓRIO**.
2. **Cena 1 & Ato I (Bloco B & Sala 04):**
   - Corredor do Bloco B com parallax de 4 camadas pelas janelas noturnas, itens inspecionáveis e entrada na **Sala 04**.
   - Pacto com a **Voz do Grimório** desbloqueando `[Z/X]` Corte Sombrio, `[X/Y]` Pacto Demoníaco (-10% HP), `[C/B]` Passo Etéreo + Bomba de Sombra e `[V/RB]` Ilusões Sombrias (+ passiva **Frenesi Carmesim**).
3. **Ato II (3 Setores + 3 Missões Secundárias):**
   - **Setor 1 (Sala 04):** Ondas de Sussurros + enigma da lousa ativando selos `1º Esq -> 2º Dir -> 3º Centro` com `[C]` atravessando barreiras de tinta (`Página 1`).
   - **Setor 2 (Laboratório Distorcido):** Poças de ácido, **Espectros da Dúvida** invulneráveis pela frente (atraia com `[V]` para golpear pelas costas!), 3 Espelhos rotativos com feixe de luz violeta/ouro abrindo o Cofre de Vidro (`Página 2` + passiva **Sede de Sangue**: +15% HP/abate) e 2 Reatores (+20 HP Máx).
   - **Setor 3 (Arquivo Morto):** Sentinelas de Papel, 2 Dossiês (+10% Ataque), `Página 3` e o duelo espelhado contra **O Reflexo Sombrio** desbloqueando `[F/LT]` **Drenar Vida** (+ 3 Armários Selados no corredor dando `+1 Elixir`).
4. **Ato III & Ato IV (Sacrifício de Memória & Guardião do Grimório):**
   - Escolha irreversível entre 3 memórias (**Vermelha +15% Dano**, **Azul -20% Recarga**, **Negra +25% Roubo de Vida**) com transformação visual sombria permanente.
   - Confronto em 3 Fases no **Auditório Sombrio**: Fase 2 com Arena Escura e 4 cópias sem sombra; Fase 3 com piso colapsando em abismos e cataclisma que exige `[C]` nos Pilares; finalize abaixo de 15% HP com `[R/RT]` **Pacto Supremo** rumo à **Cena 5**.
