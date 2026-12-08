# Guerra Civil do Multiverso — Port Nativo GBA (.gba)

Port nativo em **C++17** para **Game Boy Advance** usando **devkitARM + libtonc** (Modo 4 240x160 com page-flipping a 60 FPS e áudio PSG chiptune nativo).

## Recursos

- **3 Capítulos jogáveis:**
  - **Cap. 1 — O Fragmento (Pedro):** Pátio do Sesc, Espada de Grafite & Luz, Ultimate *Vai, Dragaozinho!*, Chefe **O Fragmento** em 3 fases.
  - **Cap. 2 — O Grimório (Marcelo Vitor):** Bloco B Sombrio, Corte Sombrio, Ultimate *Pacto Supremo!*, Chefe **Guardião do Grimório** em 3 fases.
  - **Cap. 3 — A Fé (Marcelo Alves):** Santuário, Golpe Sagrado, Ultimate *Luz do Milagre!*, Chefe **Sombra da Dúvida** em 3 fases.
- Combate de ação Top-Down com combo de 3 golpes, esquiva com i-frames, escudo/parry e Ultimate.
- Efeitos sonoros chiptune nativos via registradores PSG do GBA.

## Controles (GBA)

| Botão GBA | Ação |
| --- | --- |
| `D-Pad` | Mover em 8 direções / Navegar menus |
| `B` | Combo de 3 golpes |
| `A` | Esquiva rápida (i-frames) / Confirmar |
| `R` | Escudo / Parry (absorve dano e carrega barra de Ultimate) |
| `L` | Ultimate (quando a barra `UL` atingir 100%) |
| `Start` | Pausar |
| `Select` | Ligar / Desligar som |

## Como Compilar Localmente

Com `devkitARM` e `libtonc` instalados:

```bash
cd gba
make
```

O arquivo `guerra_civil_multiverso.gba` será gerado nesta pasta. Você pode executá-lo em emuladores como **mGBA**, **VisualBoyAdvance-M**, **RetroArch** ou em um **Game Boy Advance** real via flashcart.
