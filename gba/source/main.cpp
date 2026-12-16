#include <tonc.h>
#include "gfx.h"
#include "audio.h"
#include "game.h"

int main() {
    irq_init(nullptr);
    irq_add(II_VBLANK, nullptr);

    gfx::init();
    audio::init();
    game::init();

    while (true) {
        VBlankIntrWait();
        key_poll();
        game::update();
        game::render();
        vid_flip();
    }

    return 0;
}
