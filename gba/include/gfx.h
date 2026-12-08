#ifndef GFX_H
#define GFX_H

#include <tonc.h>

namespace gfx {

constexpr int SCREEN_W = 240;
constexpr int SCREEN_H = 160;

// Named palette indices for Mode 4 (256-color)
enum Color : u8 {
    COL_TRANSPARENT = 0,
    COL_BLACK       = 1,
    COL_WHITE       = 2,
    COL_GRAY_DARK   = 3,
    COL_GRAY        = 4,
    COL_GRAY_LIGHT  = 5,
    COL_NAVY_DARK   = 6,
    COL_NAVY        = 7,
    COL_BLUE        = 8,
    COL_CYAN        = 9,
    COL_CYAN_BRIGHT = 10,
    COL_RED_DARK    = 11,
    COL_RED         = 12,
    COL_RED_BRIGHT  = 13,
    COL_CRIMSON     = 14,
    COL_ORANGE      = 15,
    COL_GOLD        = 16,
    COL_YELLOW      = 17,
    COL_GREEN_DARK  = 18,
    COL_GREEN       = 19,
    COL_GREEN_LIGHT = 20,
    COL_PURPLE_DARK = 21,
    COL_PURPLE      = 22,
    COL_MAGENTA     = 23,
    COL_BROWN_DARK  = 24,
    COL_BROWN       = 25,
    COL_TAN         = 26,
    COL_SKIN        = 27,
    COL_SKIN_SHADE  = 28,
    COL_STONE_DARK  = 29,
    COL_STONE       = 30,
    COL_STONE_LIGHT = 31,
    COL_VOID_BG     = 32,
    COL_VOID_TILE   = 33,
    COL_VOID_ACCENT = 34,
    COL_HOLY_FLOOR  = 35,
    COL_HOLY_TRIM   = 36,
    COL_GRASS_ALT   = 37,
    COL_UI_BG       = 38,
    COL_UI_BORDER   = 39,
    COL_SHADOW      = 40
};

void init();
void clear(u8 color);
void plot(int x, int y, u8 color);
void hline(int x1, int x2, int y, u8 color);
void vline(int x, int y1, int y2, u8 color);
void rect(int x, int y, int w, int h, u8 color);
void rectOutline(int x, int y, int w, int h, u8 color);
void circle(int cx, int cy, int r, u8 color);
void circleOutline(int cx, int cy, int r, u8 color);
void line(int x0, int y0, int x1, int y1, u8 color);

// 5x7 crisp bitmap font
void drawChar(int x, int y, char c, u8 color);
void drawText(int x, int y, const char* text, u8 color);
void drawTextShadow(int x, int y, const char* text, u8 color, u8 shadow = COL_BLACK);
void drawTextCentered(int y, const char* text, u8 color);
void drawNumber(int x, int y, int value, u8 color);

// UI panel (SNES/GBA RPG style box)
void drawPanel(int x, int y, int w, int h, u8 bg = COL_UI_BG, u8 border = COL_UI_BORDER);

// Top-down pixel-art entity sprites
void drawHeroSprite(int cx, int cy, int heroId, int dir, int animFrame, bool flash, bool shieldActive);
void drawEnemySprite(int cx, int cy, int enemyType, int animFrame, bool flash);
void drawBossSprite(int cx, int cy, int chapter, int phase, int animFrame, bool flash);

} // namespace gfx

#endif // GFX_H
