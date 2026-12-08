#ifndef GAME_H
#define GAME_H

#include <tonc.h>

namespace game {

enum GameState {
    STATE_TITLE = 0,
    STATE_CHAR_SELECT,
    STATE_CONTROLS,
    STATE_DIALOG,
    STATE_PLAYING,
    STATE_PAUSED,
    STATE_VICTORY,
    STATE_GAMEOVER
};

void init();
void update();
void render();

} // namespace game

#endif // GAME_H
