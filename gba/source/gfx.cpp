#include "gfx.h"
#include <cstring>

namespace gfx {

static inline COLOR rgb(int r8, int g8, int b8) {
    return RGB15(r8 >> 3, g8 >> 3, b8 >> 3);
}

void init() {
    REG_DISPCNT = DCNT_MODE4 | DCNT_BG2;

    pal_bg_mem[COL_TRANSPARENT] = rgb(0, 0, 0);
    pal_bg_mem[COL_BLACK]       = rgb(10, 10, 16);
    pal_bg_mem[COL_WHITE]       = rgb(248, 248, 255);
    pal_bg_mem[COL_GRAY_DARK]   = rgb(48, 52, 68);
    pal_bg_mem[COL_GRAY]        = rgb(108, 114, 136);
    pal_bg_mem[COL_GRAY_LIGHT]  = rgb(184, 190, 208);

    pal_bg_mem[COL_NAVY_DARK]   = rgb(16, 20, 44);
    pal_bg_mem[COL_NAVY]        = rgb(28, 40, 84);
    pal_bg_mem[COL_BLUE]        = rgb(52, 104, 212);
    pal_bg_mem[COL_CYAN]        = rgb(64, 196, 232);
    pal_bg_mem[COL_CYAN_BRIGHT] = rgb(160, 244, 255);

    pal_bg_mem[COL_RED_DARK]    = rgb(116, 20, 32);
    pal_bg_mem[COL_RED]         = rgb(212, 44, 56);
    pal_bg_mem[COL_RED_BRIGHT]  = rgb(255, 112, 112);
    pal_bg_mem[COL_CRIMSON]     = rgb(172, 24, 68);
    pal_bg_mem[COL_ORANGE]      = rgb(244, 140, 44);
    pal_bg_mem[COL_GOLD]        = rgb(244, 196, 48);
    pal_bg_mem[COL_YELLOW]      = rgb(255, 240, 128);

    pal_bg_mem[COL_GREEN_DARK]  = rgb(32, 84, 48);
    pal_bg_mem[COL_GREEN]       = rgb(56, 140, 72);
    pal_bg_mem[COL_GREEN_LIGHT] = rgb(112, 204, 104);

    pal_bg_mem[COL_PURPLE_DARK] = rgb(44, 20, 68);
    pal_bg_mem[COL_PURPLE]      = rgb(116, 52, 176);
    pal_bg_mem[COL_MAGENTA]     = rgb(216, 72, 200);

    pal_bg_mem[COL_BROWN_DARK]  = rgb(72, 44, 28);
    pal_bg_mem[COL_BROWN]       = rgb(124, 76, 44);
    pal_bg_mem[COL_TAN]         = rgb(196, 152, 104);

    pal_bg_mem[COL_SKIN]        = rgb(244, 196, 160);
    pal_bg_mem[COL_SKIN_SHADE]  = rgb(204, 144, 108);

    pal_bg_mem[COL_STONE_DARK]  = rgb(76, 80, 92);
    pal_bg_mem[COL_STONE]       = rgb(124, 130, 144);
    pal_bg_mem[COL_STONE_LIGHT] = rgb(172, 178, 192);

    pal_bg_mem[COL_VOID_BG]     = rgb(22, 12, 34);
    pal_bg_mem[COL_VOID_TILE]   = rgb(36, 20, 56);
    pal_bg_mem[COL_VOID_ACCENT] = rgb(80, 36, 112);

    pal_bg_mem[COL_HOLY_FLOOR]  = rgb(56, 48, 68);
    pal_bg_mem[COL_HOLY_TRIM]   = rgb(132, 112, 84);
    pal_bg_mem[COL_GRASS_ALT]   = rgb(44, 118, 60);

    pal_bg_mem[COL_UI_BG]       = rgb(18, 24, 56);
    pal_bg_mem[COL_UI_BORDER]   = rgb(220, 224, 244);
    pal_bg_mem[COL_SHADOW]      = rgb(16, 20, 28);
}

void clear(u8 color) {
    u32 quad = static_cast<u32>(color);
    quad |= quad << 8;
    quad |= quad << 16;
    memset32(vid_page, quad, (SCREEN_W * SCREEN_H) / 4);
}

void plot(int x, int y, u8 color) {
    if (x < 0 || x >= SCREEN_W || y < 0 || y >= SCREEN_H) return;
    u16* dst = &vid_page[(y * SCREEN_W + x) >> 1];
    if (x & 1) {
        *dst = (*dst & 0x00FF) | (static_cast<u16>(color) << 8);
    } else {
        *dst = (*dst & 0xFF00) | color;
    }
}

void hline(int x1, int x2, int y, u8 color) {
    if (y < 0 || y >= SCREEN_H) return;
    if (x1 > x2) { int t = x1; x1 = x2; x2 = t; }
    if (x2 < 0 || x1 >= SCREEN_W) return;
    if (x1 < 0) x1 = 0;
    if (x2 >= SCREEN_W) x2 = SCREEN_W - 1;

    if (x1 & 1) {
        plot(x1, y, color);
        x1++;
    }
    if (x1 > x2) return;
    if (!(x2 & 1)) {
        plot(x2, y, color);
        x2--;
    }
    if (x1 > x2) return;

    u16 pair = static_cast<u16>(color) | (static_cast<u16>(color) << 8);
    u16* dst = &vid_page[(y * SCREEN_W + x1) >> 1];
    int count = (x2 - x1 + 1) >> 1;
    while (count-- > 0) {
        *dst++ = pair;
    }
}

void vline(int x, int y1, int y2, u8 color) {
    if (x < 0 || x >= SCREEN_W) return;
    if (y1 > y2) { int t = y1; y1 = y2; y2 = t; }
    if (y2 < 0 || y1 >= SCREEN_H) return;
    if (y1 < 0) y1 = 0;
    if (y2 >= SCREEN_H) y2 = SCREEN_H - 1;
    for (int y = y1; y <= y2; ++y) {
        plot(x, y, color);
    }
}

void rect(int x, int y, int w, int h, u8 color) {
    if (w <= 0 || h <= 0) return;
    int y2 = y + h - 1;
    int x2 = x + w - 1;
    for (int py = y; py <= y2; ++py) {
        hline(x, x2, py, color);
    }
}

void rectOutline(int x, int y, int w, int h, u8 color) {
    if (w <= 0 || h <= 0) return;
    hline(x, x + w - 1, y, color);
    hline(x, x + w - 1, y + h - 1, color);
    vline(x, y, y + h - 1, color);
    vline(x + w - 1, y, y + h - 1, color);
}

void circle(int cx, int cy, int r, u8 color) {
    if (r <= 0) return;
    int r2 = r * r;
    for (int dy = -r; dy <= r; ++dy) {
        int dx = 0;
        while ((dx + 1) * (dx + 1) + dy * dy <= r2) {
            dx++;
        }
        hline(cx - dx, cx + dx, cy + dy, color);
    }
}

void circleOutline(int cx, int cy, int r, u8 color) {
    if (r <= 0) return;
    int x = r;
    int y = 0;
    int err = 1 - x;
    while (x >= y) {
        plot(cx + x, cy + y, color);
        plot(cx + y, cy + x, color);
        plot(cx - y, cy + x, color);
        plot(cx - x, cy + y, color);
        plot(cx - x, cy - y, color);
        plot(cx - y, cy - x, color);
        plot(cx + y, cy - x, color);
        plot(cx + x, cy - y, color);
        y++;
        if (err < 0) {
            err += 2 * y + 1;
        } else {
            x--;
            err += 2 * (y - x + 1);
        }
    }
}

void line(int x0, int y0, int x1, int y1, u8 color) {
    int dx = x1 - x0;
    int dy = y1 - y0;
    int sx = (dx >= 0) ? 1 : -1;
    int sy = (dy >= 0) ? 1 : -1;
    dx = (dx >= 0) ? dx : -dx;
    dy = (dy >= 0) ? dy : -dy;
    int err = dx - dy;

    while (true) {
        plot(x0, y0, color);
        if (x0 == x1 && y0 == y1) break;
        int e2 = err << 1;
        if (e2 > -dy) { err -= dy; x0 += sx; }
        if (e2 < dx)  { err += dx; y0 += sy; }
    }
}

// Compact 5x7 font for ASCII 32..90 (space through 'Z')
// Each glyph is 5 bytes (columns), bits 0..6 = rows top-to-bottom.
static const u8 FONT_5X7[][5] = {
    {0x00,0x00,0x00,0x00,0x00}, // ' ' 32
    {0x00,0x00,0x5F,0x00,0x00}, // '!' 33
    {0x00,0x07,0x00,0x07,0x00}, // '"' 34
    {0x14,0x7F,0x14,0x7F,0x14}, // '#' 35
    {0x24,0x2A,0x7F,0x2A,0x12}, // '$' 36
    {0x23,0x13,0x08,0x64,0x62}, // '%' 37
    {0x36,0x49,0x55,0x22,0x50}, // '&' 38
    {0x00,0x05,0x03,0x00,0x00}, // ''' 39
    {0x00,0x1C,0x22,0x41,0x00}, // '(' 40
    {0x00,0x41,0x22,0x1C,0x00}, // ')' 41
    {0x14,0x08,0x3E,0x08,0x14}, // '*' 42
    {0x08,0x08,0x3E,0x08,0x08}, // '+' 43
    {0x00,0x50,0x30,0x00,0x00}, // ',' 44
    {0x08,0x08,0x08,0x08,0x08}, // '-' 45
    {0x00,0x60,0x60,0x00,0x00}, // '.' 46
    {0x20,0x10,0x08,0x04,0x02}, // '/' 47
    {0x3E,0x51,0x49,0x45,0x3E}, // '0' 48
    {0x00,0x42,0x7F,0x40,0x00}, // '1' 49
    {0x42,0x61,0x51,0x49,0x46}, // '2' 50
    {0x21,0x41,0x45,0x4B,0x31}, // '3' 51
    {0x18,0x14,0x12,0x7F,0x10}, // '4' 52
    {0x27,0x45,0x45,0x45,0x39}, // '5' 53
    {0x3C,0x4A,0x49,0x49,0x30}, // '6' 54
    {0x01,0x71,0x09,0x05,0x03}, // '7' 55
    {0x36,0x49,0x49,0x49,0x36}, // '8' 56
    {0x06,0x49,0x49,0x29,0x1E}, // '9' 57
    {0x00,0x36,0x36,0x00,0x00}, // ':' 58
    {0x00,0x56,0x36,0x00,0x00}, // ';' 59
    {0x08,0x14,0x22,0x41,0x00}, // '<' 60
    {0x14,0x14,0x14,0x14,0x14}, // '=' 61
    {0x00,0x41,0x22,0x14,0x08}, // '>' 62
    {0x02,0x01,0x51,0x09,0x06}, // '?' 63
    {0x32,0x49,0x79,0x41,0x3E}, // '@' 64
    {0x7E,0x11,0x11,0x11,0x7E}, // 'A' 65
    {0x7F,0x49,0x49,0x49,0x36}, // 'B' 66
    {0x3E,0x41,0x41,0x41,0x22}, // 'C' 67
    {0x7F,0x41,0x41,0x22,0x1C}, // 'D' 68
    {0x7F,0x49,0x49,0x49,0x41}, // 'E' 69
    {0x7F,0x09,0x09,0x09,0x01}, // 'F' 70
    {0x3E,0x41,0x49,0x49,0x7A}, // 'G' 71
    {0x7F,0x08,0x08,0x08,0x7F}, // 'H' 72
    {0x00,0x41,0x7F,0x41,0x00}, // 'I' 73
    {0x20,0x40,0x41,0x3F,0x01}, // 'J' 74
    {0x7F,0x08,0x14,0x22,0x41}, // 'K' 75
    {0x7F,0x40,0x40,0x40,0x40}, // 'L' 76
    {0x7F,0x02,0x0C,0x02,0x7F}, // 'M' 77
    {0x7F,0x04,0x08,0x10,0x7F}, // 'N' 78
    {0x3E,0x41,0x41,0x41,0x3E}, // 'O' 79
    {0x7F,0x09,0x09,0x09,0x06}, // 'P' 80
    {0x3E,0x41,0x51,0x21,0x5E}, // 'Q' 81
    {0x7F,0x09,0x19,0x29,0x46}, // 'R' 82
    {0x46,0x49,0x49,0x49,0x31}, // 'S' 83
    {0x01,0x01,0x7F,0x01,0x01}, // 'T' 84
    {0x3F,0x40,0x40,0x40,0x3F}, // 'U' 85
    {0x1F,0x20,0x40,0x20,0x1F}, // 'V' 86
    {0x3F,0x40,0x38,0x40,0x3F}, // 'W' 87
    {0x63,0x14,0x08,0x14,0x63}, // 'X' 88
    {0x07,0x08,0x70,0x08,0x07}, // 'Y' 89
    {0x61,0x51,0x49,0x45,0x43}  // 'Z' 90
};

void drawChar(int x, int y, char c, u8 color) {
    if (c >= 'a' && c <= 'z') c = c - 'a' + 'A';
    if (c < 32 || c > 90) c = ' ';
    const u8* glyph = FONT_5X7[c - 32];
    for (int col = 0; col < 5; ++col) {
        u8 bits = glyph[col];
        for (int row = 0; row < 7; ++row) {
            if (bits & (1 << row)) {
                plot(x + col, y + row, color);
            }
        }
    }
}

void drawText(int x, int y, const char* text, u8 color) {
    int cx = x;
    while (*text) {
        if (*text == '\n') {
            cx = x;
            y += 9;
        } else {
            drawChar(cx, y, *text, color);
            cx += 6;
        }
        ++text;
    }
}

void drawTextShadow(int x, int y, const char* text, u8 color, u8 shadow) {
    drawText(x + 1, y + 1, text, shadow);
    drawText(x, y, text, color);
}

void drawTextCentered(int y, const char* text, u8 color) {
    int len = static_cast<int>(std::strlen(text));
    int w = len * 6 - 1;
    int x = (SCREEN_W - w) / 2;
    drawTextShadow(x, y, text, color, COL_BLACK);
}

void drawNumber(int x, int y, int value, u8 color) {
    char buf[16];
    int idx = 0;
    bool neg = false;
    if (value < 0) { neg = true; value = -value; }
    if (value == 0) {
        buf[idx++] = '0';
    } else {
        char tmp[16];
        int t = 0;
        while (value > 0 && t < 15) {
            tmp[t++] = static_cast<char>('0' + (value % 10));
            value /= 10;
        }
        if (neg) buf[idx++] = '-';
        while (t > 0) buf[idx++] = tmp[--t];
    }
    buf[idx] = '\0';
    drawText(x, y, buf, color);
}

void drawPanel(int x, int y, int w, int h, u8 bg, u8 border) {
    rect(x, y, w, h, bg);
    rectOutline(x, y, w, h, border);
    rectOutline(x + 1, y + 1, w - 2, h - 2, COL_NAVY);
}

void drawHeroSprite(int cx, int cy, int heroId, int dir, int animFrame, bool flash, bool shieldActive) {
    // Ground shadow
    rect(cx - 5, cy + 5, 10, 3, COL_SHADOW);

    u8 tunic = COL_BLUE;
    u8 accent = COL_CYAN;
    u8 hair = COL_BROWN_DARK;
    if (heroId == 1) { // Marcelo Vitor (Grimorio)
        tunic = COL_PURPLE_DARK;
        accent = COL_CRIMSON;
        hair = COL_BLACK;
    } else if (heroId == 2) { // Marcelo Alves (Fe)
        tunic = COL_GRAY_LIGHT;
        accent = COL_GOLD;
        hair = COL_BROWN;
    }

    if (flash) {
        tunic = COL_WHITE;
        accent = COL_WHITE;
        hair = COL_WHITE;
    }

    int bob = (animFrame & 1) ? -1 : 0;

    // Legs
    int legOff = (animFrame % 4 < 2) ? 1 : -1;
    rect(cx - 4, cy + 2 + (legOff > 0 ? 1 : 0), 3, 4, flash ? COL_WHITE : COL_NAVY_DARK);
    rect(cx + 1, cy + 2 + (legOff < 0 ? 1 : 0), 3, 4, flash ? COL_WHITE : COL_NAVY_DARK);

    // Body / Tunic
    rect(cx - 5, cy - 3 + bob, 10, 6, tunic);
    hline(cx - 5, cx + 4, cy - 1 + bob, accent);

    // Head
    rect(cx - 4, cy - 9 + bob, 8, 6, flash ? COL_WHITE : COL_SKIN);
    // Hair
    rect(cx - 5, cy - 11 + bob, 10, 3, hair);
    if (dir == 0) { // facing down: eyes visible
        plot(cx - 2, cy - 6 + bob, COL_BLACK);
        plot(cx + 2, cy - 6 + bob, COL_BLACK);
    } else if (dir == 2) { // left
        plot(cx - 3, cy - 6 + bob, COL_BLACK);
    } else if (dir == 3) { // right
        plot(cx + 3, cy - 6 + bob, COL_BLACK);
    }

    // Shield / Parry aura
    if (shieldActive) {
        circleOutline(cx, cy - 2, 10, heroId == 1 ? COL_MAGENTA : (heroId == 2 ? COL_GOLD : COL_CYAN_BRIGHT));
    }
}

void drawEnemySprite(int cx, int cy, int enemyType, int animFrame, bool flash) {
    rect(cx - 5, cy + 5, 10, 3, COL_SHADOW);
    int bob = (animFrame & 1) ? -1 : 0;

    if (enemyType == 0) {
        // Sombra de Tinta
        u8 cBody = flash ? COL_WHITE : COL_PURPLE_DARK;
        u8 cEye = flash ? COL_WHITE : COL_RED_BRIGHT;
        circle(cx, cy - 2 + bob, 6, cBody);
        rect(cx - 5, cy + 1 + bob, 10, 4, cBody);
        plot(cx - 2, cy - 3 + bob, cEye);
        plot(cx + 2, cy - 3 + bob, cEye);
    } else if (enemyType == 1) {
        // Sentinela de Papel
        u8 cBody = flash ? COL_WHITE : COL_GRAY_LIGHT;
        u8 cTrim = flash ? COL_WHITE : COL_CRIMSON;
        rect(cx - 5, cy - 7 + bob, 10, 12, cBody);
        rectOutline(cx - 5, cy - 7 + bob, 10, 12, cTrim);
        hline(cx - 3, cx + 3, cy - 3 + bob, COL_BLACK);
        plot(cx - 2, cy - 5 + bob, COL_RED);
        plot(cx + 2, cy - 5 + bob, COL_RED);
    } else {
        // Espectro da Duvida
        u8 cBody = flash ? COL_WHITE : COL_PURPLE;
        u8 cCore = flash ? COL_WHITE : COL_MAGENTA;
        circle(cx, cy - 3 + bob, 7, cBody);
        circle(cx, cy - 3 + bob, 3, cCore);
        plot(cx - 2, cy - 4 + bob, COL_YELLOW);
        plot(cx + 2, cy - 4 + bob, COL_YELLOW);
    }
}

void drawBossSprite(int cx, int cy, int chapter, int phase, int animFrame, bool flash) {
    int pulse = (animFrame & 2) ? 1 : 0;
    rect(cx - 12, cy + 12, 24, 5, COL_SHADOW);

    u8 cOuter = COL_PURPLE_DARK;
    u8 cMid = COL_RED;
    u8 cCore = COL_CYAN_BRIGHT;

    if (chapter == 0) { // O Fragmento
        cOuter = (phase == 3) ? COL_CRIMSON : COL_NAVY;
        cMid   = (phase >= 2) ? COL_MAGENTA : COL_BLUE;
        cCore  = COL_CYAN_BRIGHT;
    } else if (chapter == 1) { // Guardiao do Grimorio
        cOuter = COL_PURPLE_DARK;
        cMid   = (phase >= 2) ? COL_RED_BRIGHT : COL_CRIMSON;
        cCore  = COL_GOLD;
    } else { // Sombra da Duvida
        cOuter = COL_GRAY_DARK;
        cMid   = (phase >= 2) ? COL_PURPLE : COL_NAVY;
        cCore  = COL_YELLOW;
    }

    if (flash) {
        cOuter = COL_WHITE;
        cMid = COL_WHITE;
        cCore = COL_WHITE;
    }

    // Aura ring
    circleOutline(cx, cy - 2, 15 + pulse, cMid);
    // Main body
    circle(cx, cy - 2, 12, cOuter);
    circle(cx, cy - 2, 8, cMid);
    // Core crystal
    rect(cx - 3, cy - 5, 6, 6, cCore);
    // Eyes
    rect(cx - 6, cy - 6, 3, 2, COL_WHITE);
    rect(cx + 3, cy - 6, 3, 2, COL_WHITE);
    plot(cx - 5, cy - 5, COL_BLACK);
    plot(cx + 4, cy - 5, COL_BLACK);
}

} // namespace gfx
