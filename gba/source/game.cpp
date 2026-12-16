#include "game.h"
#include "gfx.h"
#include "audio.h"

namespace game {

// Fixed-point 8.8 helpers
constexpr int FP = 8;
static inline s32 toFP(int v) { return static_cast<s32>(v) << FP; }
static inline int fromFP(s32 v) { return static_cast<int>(v >> FP); }
static inline int absInt(int v) { return v < 0 ? -v : v; }

// Simple fast LCG RNG
static u32 s_rng = 0x12345678;
static inline u32 nextRng() {
    s_rng = s_rng * 1664525u + 1013904223u;
    return (s_rng >> 16) & 0x7FFF;
}
static inline int rngRange(int lo, int hi) {
    if (hi <= lo) return lo;
    return lo + static_cast<int>(nextRng() % static_cast<u32>(hi - lo + 1));
}

// Arena bounds (inside 240x160, leaving top 22px for HUD)
constexpr int ARENA_L = 12;
constexpr int ARENA_R = 228;
constexpr int ARENA_T = 26;
constexpr int ARENA_B = 148;

struct Player {
    s32 x, y;
    int dir;          // 0=down, 1=up, 2=left, 3=right
    int hp, maxHp;
    int ink, maxInk;  // Ultimate gauge (0..100)
    int attackTimer;
    int attackCooldown;
    int comboStep;
    int dashTimer;
    int dashCooldown;
    s32 dashVx, dashVy;
    int shieldTimer;
    int shieldCooldown;
    int invulnTimer;
    int animTick;
    int ultFlashTimer;
};

struct Enemy {
    bool active;
    int type;         // 0=Sombra, 1=Sentinela, 2=Espectro
    s32 x, y;
    s32 vx, vy;
    int hp, maxHp;
    int hitFlash;
    int aiTimer;
    int animTick;
};

struct Boss {
    bool active;
    s32 x, y;
    s32 vx, vy;
    int hp, maxHp;
    int phase;        // 1, 2, 3
    int hitFlash;
    int attackTimer;
    int patternIdx;
    int animTick;
};

struct Projectile {
    bool active;
    bool fromPlayer;
    s32 x, y;
    s32 vx, vy;
    int life;
    u8 color;
};

struct Particle {
    bool active;
    s32 x, y;
    s32 vx, vy;
    int life;
    u8 color;
};

struct Pickup {
    bool active;
    int x, y;
    int life;
};

constexpr int MAX_ENEMIES = 10;
constexpr int MAX_PROJECTILES = 24;
constexpr int MAX_PARTICLES = 32;
constexpr int MAX_PICKUPS = 6;

static GameState s_state = STATE_TITLE;
static int s_menuCursor = 0;
static int s_pauseCursor = 0;
static int s_chapter = 0;       // 0=Cap1 Pedro, 1=Cap2 Vitor, 2=Cap3 Alves
static int s_wave = 0;          // 0=Wave1, 1=Wave2, 2=Boss
static int s_score = 0;
static int s_frame = 0;
static int s_shakeTimer = 0;

static Player s_player;
static Enemy s_enemies[MAX_ENEMIES];
static Boss s_boss;
static Projectile s_proj[MAX_PROJECTILES];
static Particle s_parts[MAX_PARTICLES];
static Pickup s_pickups[MAX_PICKUPS];

// Dialog system
static const char* s_dialogSpeaker = "";
static const char* s_dialogLines[4] = { nullptr, nullptr, nullptr, nullptr };
static int s_dialogCount = 0;
static int s_dialogIdx = 0;
static GameState s_dialogNextState = STATE_PLAYING;

static const char* CHAPTER_NAMES[3] = {
    "CAP 1: O FRAGMENTO",
    "CAP 2: O GRIMORIO",
    "CAP 3: A FE"
};

static const char* HERO_NAMES[3] = {
    "PEDRO",
    "MARCELO VITOR",
    "MARCELO ALVES"
};

static const char* BOSS_NAMES[3] = {
    "O FRAGMENTO",
    "GUARDIAO DO GRIMORIO",
    "SOMBRA DA DUVIDA"
};

static const char* ULT_NAMES[3] = {
    "VAI, DRAGAOZINHO!",
    "PACTO SUPREMO!",
    "LUZ DO MILAGRE!"
};

static void spawnParticles(int x, int y, int count, u8 color) {
    for (int i = 0; i < MAX_PARTICLES && count > 0; ++i) {
        if (!s_parts[i].active) {
            s_parts[i].active = true;
            s_parts[i].x = toFP(x);
            s_parts[i].y = toFP(y);
            s_parts[i].vx = rngRange(-320, 320);
            s_parts[i].vy = rngRange(-320, 320);
            s_parts[i].life = rngRange(10, 22);
            s_parts[i].color = color;
            count--;
        }
    }
}

static void spawnProjectile(bool fromPlayer, int x, int y, s32 vx, s32 vy, u8 color, int life = 110) {
    for (int i = 0; i < MAX_PROJECTILES; ++i) {
        if (!s_proj[i].active) {
            s_proj[i].active = true;
            s_proj[i].fromPlayer = fromPlayer;
            s_proj[i].x = toFP(x);
            s_proj[i].y = toFP(y);
            s_proj[i].vx = vx;
            s_proj[i].vy = vy;
            s_proj[i].life = life;
            s_proj[i].color = color;
            return;
        }
    }
}

static void spawnPickup(int x, int y) {
    for (int i = 0; i < MAX_PICKUPS; ++i) {
        if (!s_pickups[i].active) {
            s_pickups[i].active = true;
            s_pickups[i].x = x;
            s_pickups[i].y = y;
            s_pickups[i].life = 420;
            return;
        }
    }
}

static void clearEntities() {
    for (int i = 0; i < MAX_ENEMIES; ++i) s_enemies[i].active = false;
    for (int i = 0; i < MAX_PROJECTILES; ++i) s_proj[i].active = false;
    for (int i = 0; i < MAX_PARTICLES; ++i) s_parts[i].active = false;
    for (int i = 0; i < MAX_PICKUPS; ++i) s_pickups[i].active = false;
    s_boss.active = false;
}

static void startDialog(const char* speaker, const char* l0, const char* l1, const char* l2, GameState next) {
    s_dialogSpeaker = speaker;
    s_dialogLines[0] = l0;
    s_dialogLines[1] = l1;
    s_dialogLines[2] = l2;
    s_dialogCount = 0;
    if (l0) s_dialogCount++;
    if (l1) s_dialogCount++;
    if (l2) s_dialogCount++;
    s_dialogIdx = 0;
    s_dialogNextState = next;
    s_state = STATE_DIALOG;
}

static void spawnWave(int wave) {
    clearEntities();
    s_wave = wave;
    if (wave < 2) {
        int count = 4 + wave * 2 + s_chapter;
        if (count > MAX_ENEMIES) count = MAX_ENEMIES;
        for (int i = 0; i < count; ++i) {
            Enemy& e = s_enemies[i];
            e.active = true;
            e.type = (i + s_chapter) % 3;
            int side = i & 3;
            if (side == 0) { e.x = toFP(rngRange(24, 216)); e.y = toFP(34); }
            else if (side == 1) { e.x = toFP(rngRange(24, 216)); e.y = toFP(140); }
            else if (side == 2) { e.x = toFP(22); e.y = toFP(rngRange(36, 136)); }
            else { e.x = toFP(218); e.y = toFP(rngRange(36, 136)); }
            e.vx = 0;
            e.vy = 0;
            e.maxHp = 26 + s_chapter * 8 + wave * 6;
            e.hp = e.maxHp;
            e.hitFlash = 0;
            e.aiTimer = rngRange(20, 60);
            e.animTick = i * 7;
        }
    } else {
        // Boss wave
        s_boss.active = true;
        s_boss.x = toFP(120);
        s_boss.y = toFP(52);
        s_boss.vx = 140;
        s_boss.vy = 0;
        s_boss.maxHp = 180 + s_chapter * 50;
        s_boss.hp = s_boss.maxHp;
        s_boss.phase = 1;
        s_boss.hitFlash = 0;
        s_boss.attackTimer = 50;
        s_boss.patternIdx = 0;
        s_boss.animTick = 0;

        if (s_chapter == 0) {
            startDialog("O FRAGMENTO",
                "O CEU DO SESC SE PARTE EM FENDAS!",
                "DERROTE O FRAGMENTO EM 3 FASES.",
                "CARREGUE A BARRA E USE [L] ULTIMATE!",
                STATE_PLAYING);
        } else if (s_chapter == 1) {
            startDialog("GUARDIAO DO GRIMORIO",
                "O AUDITORIO SOMBRIO TREME...",
                "SUPERE AS 3 FASES DO GUARDIAO!",
                "USE [R] ESCUDO E [L] PACTO SUPREMO!",
                STATE_PLAYING);
        } else {
            startDialog("SOMBRA DA DUVIDA",
                "A FE DO SEMINARISTA SERA PROVADA!",
                "DERROTE A SOMBRA DA DUVIDA!",
                "USE [L] LUZ DO MILAGRE PARA VENCER!",
                STATE_PLAYING);
        }
    }
}

static void startChapter(int chapter) {
    s_chapter = chapter;
    s_player.x = toFP(120);
    s_player.y = toFP(115);
    s_player.dir = 1;
    s_player.maxHp = 100;
    s_player.hp = 100;
    s_player.maxInk = 100;
    s_player.ink = 35;
    s_player.attackTimer = 0;
    s_player.attackCooldown = 0;
    s_player.comboStep = 0;
    s_player.dashTimer = 0;
    s_player.dashCooldown = 0;
    s_player.shieldTimer = 0;
    s_player.shieldCooldown = 0;
    s_player.invulnTimer = 0;
    s_player.animTick = 0;
    s_player.ultFlashTimer = 0;
    s_shakeTimer = 0;

    spawnWave(0);

    if (chapter == 0) {
        startDialog("CAP 1 - PATIO DO SESC",
            "PEDRO DESPERTA A ESPADA DE GRAFITE!",
            "SOMBRAS INVADEM O PATIO CENTRAL.",
            "[B] ATACAR  [A] ESQUIVA  [R] ESCUDO",
            STATE_PLAYING);
    } else if (chapter == 1) {
        startDialog("CAP 2 - BLOCO B",
            "MARCELO VITOR FAZ O PACTO DO GRIMORIO.",
            "ESPECTROS BLOQUEIAM A SALA 04.",
            "[B] CORTE  [A] PASSO ETEREO  [L] ULT",
            STATE_PLAYING);
    } else {
        startDialog("CAP 3 - SANTUARIO",
            "MARCELO ALVES ERGUERA A LUZ DA FE!",
            "PURIFIQUE AS SOMBRAS DO MULTIVERSO.",
            "[B] GOLPE  [A] DASH  [R] ESCUDO",
            STATE_PLAYING);
    }
}

void init() {
    s_state = STATE_TITLE;
    s_menuCursor = 0;
    s_chapter = 0;
    s_score = 0;
    s_frame = 0;
    clearEntities();
}

static void hurtPlayer(int dmg) {
    if (s_player.invulnTimer > 0 || s_player.dashTimer > 0) return;
    if (s_player.shieldTimer > 0) {
        // Perfect block / parry!
        audio::sfxParry();
        s_player.ink += 15;
        if (s_player.ink > s_player.maxInk) s_player.ink = s_player.maxInk;
        s_player.invulnTimer = 18;
        spawnParticles(fromFP(s_player.x), fromFP(s_player.y), 8, gfx::COL_CYAN_BRIGHT);
        return;
    }
    s_player.hp -= dmg;
    s_player.invulnTimer = 36;
    s_shakeTimer = 8;
    audio::sfxPlayerHurt();
    spawnParticles(fromFP(s_player.x), fromFP(s_player.y), 10, gfx::COL_RED_BRIGHT);
    if (s_player.hp <= 0) {
        s_player.hp = 0;
        s_state = STATE_GAMEOVER;
    }
}

static void updatePlaying() {
    if (key_hit(KEY_START)) {
        s_pauseCursor = 0;
        s_state = STATE_PAUSED;
        audio::sfxMenuConfirm();
        return;
    }
    if (key_hit(KEY_SELECT)) {
        audio::setMuted(!audio::isMuted());
    }

    if (s_shakeTimer > 0) s_shakeTimer--;
    if (s_player.invulnTimer > 0) s_player.invulnTimer--;
    if (s_player.attackTimer > 0) s_player.attackTimer--;
    if (s_player.attackCooldown > 0) s_player.attackCooldown--;
    if (s_player.dashCooldown > 0) s_player.dashCooldown--;
    if (s_player.shieldTimer > 0) s_player.shieldTimer--;
    if (s_player.shieldCooldown > 0) s_player.shieldCooldown--;
    if (s_player.ultFlashTimer > 0) s_player.ultFlashTimer--;

    // Movement input
    int dx = 0, dy = 0;
    if (key_is_down(KEY_LEFT))  { dx = -1; s_player.dir = 2; }
    if (key_is_down(KEY_RIGHT)) { dx = 1;  s_player.dir = 3; }
    if (key_is_down(KEY_UP))    { dy = -1; s_player.dir = 1; }
    if (key_is_down(KEY_DOWN))  { dy = 1;  s_player.dir = 0; }

    // Dash (A)
    if (key_hit(KEY_A) && s_player.dashCooldown == 0) {
        s_player.dashTimer = 10;
        s_player.dashCooldown = 28;
        s32 spd = 880;
        if (dx == 0 && dy == 0) {
            if (s_player.dir == 0) dy = 1;
            else if (s_player.dir == 1) dy = -1;
            else if (s_player.dir == 2) dx = -1;
            else dx = 1;
        }
        if (dx != 0 && dy != 0) spd = 620;
        s_player.dashVx = dx * spd;
        s_player.dashVy = dy * spd;
        audio::sfxDash();
        spawnParticles(fromFP(s_player.x), fromFP(s_player.y), 6, gfx::COL_CYAN);
    }

    // Shield / Parry (R)
    if (key_hit(KEY_R) && s_player.shieldCooldown == 0) {
        s_player.shieldTimer = 22;
        s_player.shieldCooldown = 50;
        audio::sfxParry();
    }

    // Ultimate (L)
    if (key_hit(KEY_L) && s_player.ink >= s_player.maxInk) {
        s_player.ink = 0;
        s_player.ultFlashTimer = 24;
        s_player.invulnTimer = 45;
        s_shakeTimer = 16;
        audio::sfxUltimate();
        // Damage all enemies & boss, clear enemy projectiles
        for (int i = 0; i < MAX_PROJECTILES; ++i) {
            if (s_proj[i].active && !s_proj[i].fromPlayer) {
                s_proj[i].active = false;
            }
        }
        for (int i = 0; i < MAX_ENEMIES; ++i) {
            if (s_enemies[i].active) {
                s_enemies[i].hp -= 45;
                s_enemies[i].hitFlash = 10;
                spawnParticles(fromFP(s_enemies[i].x), fromFP(s_enemies[i].y), 8, gfx::COL_GOLD);
            }
        }
        if (s_boss.active) {
            s_boss.hp -= 55;
            s_boss.hitFlash = 12;
            spawnParticles(fromFP(s_boss.x), fromFP(s_boss.y), 14, gfx::COL_GOLD);
        }
    }

    // Melee 3-hit combo (B)
    if (key_hit(KEY_B) && s_player.attackCooldown == 0) {
        s_player.attackTimer = 10;
        s_player.attackCooldown = 14;
        s_player.comboStep = (s_player.comboStep + 1) % 3;
        audio::sfxSlash(s_player.comboStep);

        // Compute slash hitbox
        int px = fromFP(s_player.x);
        int py = fromFP(s_player.y);
        int hx = px, hy = py;
        if (s_player.dir == 0) hy += 14;
        else if (s_player.dir == 1) hy -= 14;
        else if (s_player.dir == 2) hx -= 14;
        else hx += 14;

        int dmg = (s_player.comboStep == 2) ? 18 : 12;
        if (s_chapter == 1) dmg += 2; // Marcelo Vitor bonus attack

        // Hit enemies
        for (int i = 0; i < MAX_ENEMIES; ++i) {
            if (!s_enemies[i].active) continue;
            int ex = fromFP(s_enemies[i].x);
            int ey = fromFP(s_enemies[i].y);
            if (absInt(ex - hx) < 18 && absInt(ey - hy) < 18) {
                s_enemies[i].hp -= dmg;
                s_enemies[i].hitFlash = 6;
                // Knockback
                s_enemies[i].x += (ex >= px ? toFP(6) : toFP(-6));
                s_enemies[i].y += (ey >= py ? toFP(6) : toFP(-6));
                s_player.ink += 7;
                if (s_player.ink > s_player.maxInk) s_player.ink = s_player.maxInk;
                audio::sfxHitEnemy();
                spawnParticles(ex, ey, 5, gfx::COL_YELLOW);
            }
        }

        // Hit boss
        if (s_boss.active) {
            int bx = fromFP(s_boss.x);
            int by = fromFP(s_boss.y);
            if (absInt(bx - hx) < 24 && absInt(by - hy) < 24) {
                s_boss.hp -= dmg;
                s_boss.hitFlash = 6;
                s_player.ink += 6;
                if (s_player.ink > s_player.maxInk) s_player.ink = s_player.maxInk;
                audio::sfxHitEnemy();
                spawnParticles(bx, by, 6, gfx::COL_CYAN_BRIGHT);
            }
        }
    }

    // Apply player velocity
    if (s_player.dashTimer > 0) {
        s_player.dashTimer--;
        s_player.x += s_player.dashVx;
        s_player.y += s_player.dashVy;
    } else if (dx != 0 || dy != 0) {
        s32 spd = (dx != 0 && dy != 0) ? 260 : 368;
        s_player.x += dx * spd;
        s_player.y += dy * spd;
        s_player.animTick++;
    }

    // Clamp player to arena
    if (s_player.x < toFP(ARENA_L)) s_player.x = toFP(ARENA_L);
    if (s_player.x > toFP(ARENA_R)) s_player.x = toFP(ARENA_R);
    if (s_player.y < toFP(ARENA_T)) s_player.y = toFP(ARENA_T);
    if (s_player.y > toFP(ARENA_B)) s_player.y = toFP(ARENA_B);

    int px = fromFP(s_player.x);
    int py = fromFP(s_player.y);

    // Update enemies
    int aliveEnemies = 0;
    for (int i = 0; i < MAX_ENEMIES; ++i) {
        Enemy& e = s_enemies[i];
        if (!e.active) continue;
        if (e.hp <= 0) {
            e.active = false;
            s_score += 100;
            spawnParticles(fromFP(e.x), fromFP(e.y), 10, gfx::COL_MAGENTA);
            if ((nextRng() % 4) == 0) {
                spawnPickup(fromFP(e.x), fromFP(e.y));
            }
            continue;
        }
        aliveEnemies++;
        if (e.hitFlash > 0) e.hitFlash--;
        e.animTick++;

        int ex = fromFP(e.x);
        int ey = fromFP(e.y);
        int mdx = px - ex;
        int mdy = py - ey;

        s32 spd = (e.type == 0) ? 175 : (e.type == 1 ? 135 : 155);
        if (mdx > 4) e.x += spd;
        else if (mdx < -4) e.x -= spd;
        if (mdy > 4) e.y += spd;
        else if (mdy < -4) e.y -= spd;

        // Clamp
        if (e.x < toFP(ARENA_L)) e.x = toFP(ARENA_L);
        if (e.x > toFP(ARENA_R)) e.x = toFP(ARENA_R);
        if (e.y < toFP(ARENA_T)) e.y = toFP(ARENA_T);
        if (e.y > toFP(ARENA_B)) e.y = toFP(ARENA_B);

        // Ranged attack for Sentinela / Espectro
        if (e.type >= 1) {
            e.aiTimer--;
            if (e.aiTimer <= 0) {
                e.aiTimer = 85 + rngRange(0, 35);
                s32 pvx = (mdx > 12) ? 280 : (mdx < -12 ? -280 : 0);
                s32 pvy = (mdy > 12) ? 280 : (mdy < -12 ? -280 : 0);
                if (pvx != 0 || pvy != 0) {
                    spawnProjectile(false, ex, ey, pvx, pvy, gfx::COL_RED_BRIGHT);
                }
            }
        }

        // Contact damage
        if (absInt(ex - px) < 11 && absInt(ey - py) < 11) {
            hurtPlayer(10);
        }
    }

    // Update boss
    if (s_boss.active) {
        if (s_boss.hp <= 0) {
            s_boss.active = false;
            s_score += 1000;
            audio::sfxVictory();
            spawnParticles(fromFP(s_boss.x), fromFP(s_boss.y), 24, gfx::COL_GOLD);
            s_state = STATE_VICTORY;
            return;
        }
        if (s_boss.hitFlash > 0) s_boss.hitFlash--;
        s_boss.animTick++;

        // Phase transitions
        int hpPct = (s_boss.hp * 100) / s_boss.maxHp;
        if (hpPct <= 33 && s_boss.phase < 3) {
            s_boss.phase = 3;
            s_shakeTimer = 12;
            audio::sfxUltimate();
        } else if (hpPct <= 66 && s_boss.phase < 2) {
            s_boss.phase = 2;
            s_shakeTimer = 8;
        }

        // Boss movement
        s32 bSpd = 160 + s_boss.phase * 55;
        if (s_boss.vx > 0) s_boss.x += bSpd;
        else s_boss.x -= bSpd;
        if (s_boss.x < toFP(34)) s_boss.vx = 1;
        if (s_boss.x > toFP(206)) s_boss.vx = -1;

        int bx = fromFP(s_boss.x);
        int by = fromFP(s_boss.y);

        // Boss attacks
        s_boss.attackTimer--;
        if (s_boss.attackTimer <= 0) {
            s_boss.attackTimer = 68 - s_boss.phase * 14;
            s_boss.patternIdx = (s_boss.patternIdx + 1) % 3;

            if (s_boss.patternIdx == 0) {
                // Fan of projectiles downward
                spawnProjectile(false, bx, by + 10, -200, 300, gfx::COL_MAGENTA);
                spawnProjectile(false, bx, by + 10,    0, 340, gfx::COL_RED_BRIGHT);
                spawnProjectile(false, bx, by + 10,  200, 300, gfx::COL_MAGENTA);
            } else if (s_boss.patternIdx == 1) {
                // Aimed burst toward player
                s32 avx = (px > bx + 10) ? 260 : (px < bx - 10 ? -260 : 0);
                s32 avy = (py > by + 10) ? 300 : -220;
                spawnProjectile(false, bx, by, avx, avy, gfx::COL_GOLD);
                if (s_boss.phase >= 2) {
                    spawnProjectile(false, bx - 10, by, avx - 100, avy, gfx::COL_ORANGE);
                    spawnProjectile(false, bx + 10, by, avx + 100, avy, gfx::COL_ORANGE);
                }
            } else {
                // Radial 4-way or 8-way in phase 3
                spawnProjectile(false, bx, by,  280,    0, gfx::COL_CYAN_BRIGHT);
                spawnProjectile(false, bx, by, -280,    0, gfx::COL_CYAN_BRIGHT);
                spawnProjectile(false, bx, by,    0,  280, gfx::COL_CYAN_BRIGHT);
                spawnProjectile(false, bx, by,    0, -280, gfx::COL_CYAN_BRIGHT);
                if (s_boss.phase == 3) {
                    spawnProjectile(false, bx, by,  200,  200, gfx::COL_RED_BRIGHT);
                    spawnProjectile(false, bx, by, -200,  200, gfx::COL_RED_BRIGHT);
                    spawnProjectile(false, bx, by,  200, -200, gfx::COL_RED_BRIGHT);
                    spawnProjectile(false, bx, by, -200, -200, gfx::COL_RED_BRIGHT);
                }
            }
        }

        // Boss contact damage
        if (absInt(bx - px) < 18 && absInt(by - py) < 18) {
            hurtPlayer(14);
        }
    } else if (aliveEnemies == 0) {
        // Next wave!
        spawnWave(s_wave + 1);
    }

    // Update projectiles
    for (int i = 0; i < MAX_PROJECTILES; ++i) {
        Projectile& p = s_proj[i];
        if (!p.active) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        int x = fromFP(p.x);
        int y = fromFP(p.y);
        if (p.life <= 0 || x < ARENA_L - 6 || x > ARENA_R + 6 || y < ARENA_T - 6 || y > ARENA_B + 6) {
            p.active = false;
            continue;
        }
        if (!p.fromPlayer) {
            if (absInt(x - px) < 9 && absInt(y - py) < 9) {
                p.active = false;
                hurtPlayer(10);
            }
        }
    }

    // Update pickups
    for (int i = 0; i < MAX_PICKUPS; ++i) {
        Pickup& pk = s_pickups[i];
        if (!pk.active) continue;
        pk.life--;
        if (pk.life <= 0) { pk.active = false; continue; }
        if (absInt(pk.x - px) < 12 && absInt(pk.y - py) < 12) {
            pk.active = false;
            s_player.hp += 20;
            if (s_player.hp > s_player.maxHp) s_player.hp = s_player.maxHp;
            audio::sfxMenuConfirm();
            spawnParticles(pk.x, pk.y, 6, gfx::COL_GREEN_LIGHT);
        }
    }

    // Update particles
    for (int i = 0; i < MAX_PARTICLES; ++i) {
        Particle& pt = s_parts[i];
        if (!pt.active) continue;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
        if (pt.life <= 0) pt.active = false;
    }
}

void update() {
    s_frame++;

    switch (s_state) {
        case STATE_TITLE:
            if (key_hit(KEY_UP)) {
                s_menuCursor = (s_menuCursor + 2) % 3;
                audio::sfxMenuMove();
            } else if (key_hit(KEY_DOWN)) {
                s_menuCursor = (s_menuCursor + 1) % 3;
                audio::sfxMenuMove();
            } else if (key_hit(KEY_A) || key_hit(KEY_START)) {
                audio::sfxMenuConfirm();
                if (s_menuCursor == 0) {
                    s_score = 0;
                    startChapter(0);
                } else if (s_menuCursor == 1) {
                    s_menuCursor = 0;
                    s_state = STATE_CHAR_SELECT;
                } else {
                    s_state = STATE_CONTROLS;
                }
            }
            break;

        case STATE_CHAR_SELECT:
            if (key_hit(KEY_UP)) {
                s_menuCursor = (s_menuCursor + 2) % 3;
                audio::sfxMenuMove();
            } else if (key_hit(KEY_DOWN)) {
                s_menuCursor = (s_menuCursor + 1) % 3;
                audio::sfxMenuMove();
            } else if (key_hit(KEY_B)) {
                s_menuCursor = 1;
                s_state = STATE_TITLE;
                audio::sfxMenuMove();
            } else if (key_hit(KEY_A) || key_hit(KEY_START)) {
                audio::sfxMenuConfirm();
                s_score = 0;
                startChapter(s_menuCursor);
            }
            break;

        case STATE_CONTROLS:
            if (key_hit(KEY_A) || key_hit(KEY_B) || key_hit(KEY_START)) {
                s_state = STATE_TITLE;
                audio::sfxMenuMove();
            }
            break;

        case STATE_DIALOG:
            if (key_hit(KEY_A) || key_hit(KEY_B) || key_hit(KEY_START)) {
                audio::sfxMenuMove();
                s_dialogIdx++;
                if (s_dialogIdx >= s_dialogCount) {
                    s_state = s_dialogNextState;
                }
            }
            break;

        case STATE_PLAYING:
            updatePlaying();
            break;

        case STATE_PAUSED:
            if (key_hit(KEY_UP)) {
                s_pauseCursor = (s_pauseCursor + 2) % 3;
                audio::sfxMenuMove();
            } else if (key_hit(KEY_DOWN)) {
                s_pauseCursor = (s_pauseCursor + 1) % 3;
                audio::sfxMenuMove();
            } else if (key_hit(KEY_START) || key_hit(KEY_B)) {
                s_state = STATE_PLAYING;
                audio::sfxMenuMove();
            } else if (key_hit(KEY_A)) {
                audio::sfxMenuConfirm();
                if (s_pauseCursor == 0) {
                    s_state = STATE_PLAYING;
                } else if (s_pauseCursor == 1) {
                    audio::setMuted(!audio::isMuted());
                } else {
                    s_menuCursor = 0;
                    s_state = STATE_TITLE;
                }
            }
            break;

        case STATE_VICTORY:
            if (key_hit(KEY_A) || key_hit(KEY_START)) {
                audio::sfxMenuConfirm();
                if (s_chapter < 2) {
                    startChapter(s_chapter + 1);
                } else {
                    s_menuCursor = 0;
                    s_state = STATE_TITLE;
                }
            } else if (key_hit(KEY_B)) {
                s_menuCursor = 0;
                s_state = STATE_TITLE;
            }
            break;

        case STATE_GAMEOVER:
            if (key_hit(KEY_A) || key_hit(KEY_START)) {
                audio::sfxMenuConfirm();
                startChapter(s_chapter);
            } else if (key_hit(KEY_B)) {
                s_menuCursor = 0;
                s_state = STATE_TITLE;
            }
            break;
    }
}

static void renderArena(int ox, int oy) {
    // Background tile pattern per chapter
    u8 bgBase = gfx::COL_GREEN_DARK;
    u8 bgTile = gfx::COL_GRASS_ALT;
    u8 wallCol = gfx::COL_STONE_DARK;
    u8 trimCol = gfx::COL_STONE_LIGHT;

    if (s_chapter == 1) { // Bloco B / Grimorio
        bgBase = gfx::COL_VOID_BG;
        bgTile = gfx::COL_VOID_TILE;
        wallCol = gfx::COL_PURPLE_DARK;
        trimCol = gfx::COL_CRIMSON;
    } else if (s_chapter == 2) { // Santuario
        bgBase = gfx::COL_HOLY_FLOOR;
        bgTile = gfx::COL_NAVY_DARK;
        wallCol = gfx::COL_STONE_DARK;
        trimCol = gfx::COL_GOLD;
    }

    gfx::clear(wallCol);
    gfx::rect(ARENA_L - 4 + ox, ARENA_T - 4 + oy,
              (ARENA_R - ARENA_L) + 8, (ARENA_B - ARENA_T) + 8, bgBase);

    // Checkerboard floor tiles (16x16)
    for (int ty = ARENA_T; ty < ARENA_B; ty += 16) {
        for (int tx = ARENA_L; tx < ARENA_R; tx += 16) {
            if (((tx >> 4) + (ty >> 4)) & 1) {
                gfx::rect(tx + ox, ty + oy, 14, 14, bgTile);
            }
        }
    }

    // Arena border
    gfx::rectOutline(ARENA_L - 4 + ox, ARENA_T - 4 + oy,
                     (ARENA_R - ARENA_L) + 8, (ARENA_B - ARENA_T) + 8, trimCol);

    // Pickups
    for (int i = 0; i < MAX_PICKUPS; ++i) {
        if (!s_pickups[i].active) continue;
        int x = s_pickups[i].x + ox;
        int y = s_pickups[i].y + oy;
        gfx::circle(x, y, 4, gfx::COL_GREEN_LIGHT);
        gfx::plot(x, y, gfx::COL_WHITE);
    }

    // Enemies
    for (int i = 0; i < MAX_ENEMIES; ++i) {
        const Enemy& e = s_enemies[i];
        if (!e.active) continue;
        gfx::drawEnemySprite(fromFP(e.x) + ox, fromFP(e.y) + oy, e.type, e.animTick >> 3, e.hitFlash > 0);
    }

    // Boss
    if (s_boss.active) {
        gfx::drawBossSprite(fromFP(s_boss.x) + ox, fromFP(s_boss.y) + oy,
                            s_chapter, s_boss.phase, s_boss.animTick >> 2, s_boss.hitFlash > 0);
    }

    // Player
    if ((s_player.invulnTimer & 2) == 0) {
        gfx::drawHeroSprite(fromFP(s_player.x) + ox, fromFP(s_player.y) + oy,
                            s_chapter, s_player.dir, s_player.animTick >> 2,
                            s_player.dashTimer > 0, s_player.shieldTimer > 0);
    }

    // Slash arc visual
    if (s_player.attackTimer > 0) {
        int px = fromFP(s_player.x) + ox;
        int py = fromFP(s_player.y) + oy;
        u8 slashCol = (s_chapter == 0) ? gfx::COL_CYAN_BRIGHT :
                      (s_chapter == 1 ? gfx::COL_RED_BRIGHT : gfx::COL_GOLD);
        if (s_player.dir == 0)      gfx::rect(px - 10, py + 7, 20, 6, slashCol);
        else if (s_player.dir == 1) gfx::rect(px - 10, py - 15, 20, 6, slashCol);
        else if (s_player.dir == 2) gfx::rect(px - 16, py - 8, 6, 16, slashCol);
        else                        gfx::rect(px + 10, py - 8, 6, 16, slashCol);
    }

    // Projectiles
    for (int i = 0; i < MAX_PROJECTILES; ++i) {
        if (!s_proj[i].active) continue;
        int x = fromFP(s_proj[i].x) + ox;
        int y = fromFP(s_proj[i].y) + oy;
        gfx::circle(x, y, 3, s_proj[i].color);
        gfx::plot(x, y, gfx::COL_WHITE);
    }

    // Particles
    for (int i = 0; i < MAX_PARTICLES; ++i) {
        if (!s_parts[i].active) continue;
        gfx::rect(fromFP(s_parts[i].x) + ox, fromFP(s_parts[i].y) + oy, 2, 2, s_parts[i].color);
    }

    // Ultimate flash overlay
    if (s_player.ultFlashTimer > 0) {
        gfx::rectOutline(4, 24, 232, 130, gfx::COL_GOLD);
        gfx::drawTextCentered(72, ULT_NAMES[s_chapter], gfx::COL_YELLOW);
    }
}

static void renderHUD() {
    // Top bar
    gfx::rect(0, 0, gfx::SCREEN_W, 21, gfx::COL_NAVY_DARK);
    gfx::hline(0, gfx::SCREEN_W - 1, 21, gfx::COL_UI_BORDER);

    // HP Bar
    gfx::drawText(4, 3, "HP", gfx::COL_RED_BRIGHT);
    gfx::rect(18, 4, 62, 6, gfx::COL_BLACK);
    int hpW = (s_player.hp * 60) / s_player.maxHp;
    if (hpW > 0) gfx::rect(19, 5, hpW, 4, s_player.hp > 30 ? gfx::COL_GREEN_LIGHT : gfx::COL_RED);

    // Ink / Ultimate Bar
    gfx::drawText(4, 12, "UL", gfx::COL_CYAN_BRIGHT);
    gfx::rect(18, 13, 62, 6, gfx::COL_BLACK);
    int inkW = (s_player.ink * 60) / s_player.maxInk;
    if (inkW > 0) {
        u8 c = (s_player.ink >= s_player.maxInk && (s_frame & 8)) ? gfx::COL_YELLOW : gfx::COL_CYAN;
        gfx::rect(19, 14, inkW, 4, c);
    }

    // Chapter & Wave / Boss HP
    if (s_boss.active) {
        gfx::drawText(88, 3, BOSS_NAMES[s_chapter], gfx::COL_GOLD);
        gfx::rect(88, 12, 102, 6, gfx::COL_BLACK);
        int bW = (s_boss.hp * 100) / s_boss.maxHp;
        if (bW > 0) gfx::rect(89, 13, bW, 4, gfx::COL_MAGENTA);
    } else {
        gfx::drawText(88, 3, HERO_NAMES[s_chapter], gfx::COL_WHITE);
        gfx::drawText(88, 12, s_wave == 0 ? "ONDA 1/2" : "ONDA 2/2", gfx::COL_GRAY_LIGHT);
    }

    // Score
    gfx::drawText(198, 3, "PTS", gfx::COL_GOLD);
    gfx::drawNumber(198, 12, s_score, gfx::COL_WHITE);
}

static void renderTitle() {
    gfx::clear(gfx::COL_NAVY_DARK);

    // Animated multiverse rift lines
    for (int i = 0; i < 16; ++i) {
        int sx = (i * 37 + s_frame) % gfx::SCREEN_W;
        int sy = (i * 23) % gfx::SCREEN_H;
        gfx::plot(sx, sy, (i & 1) ? gfx::COL_CYAN : gfx::COL_MAGENTA);
    }
    gfx::circleOutline(120, 44, 24 + ((s_frame >> 3) & 3), gfx::COL_PURPLE);
    gfx::circleOutline(120, 44, 16, gfx::COL_CYAN);

    gfx::drawTextCentered(18, "GUERRA CIVIL DO", gfx::COL_GOLD);
    gfx::drawTextCentered(30, "MULTIVERSO", gfx::COL_CYAN_BRIGHT);
    gfx::drawTextCentered(44, "GBA EDITION", gfx::COL_MAGENTA);

    gfx::drawPanel(52, 72, 136, 58);
    const char* items[3] = { "NOVO JOGO", "CAPITULOS", "CONTROLES" };
    for (int i = 0; i < 3; ++i) {
        u8 col = (i == s_menuCursor) ? gfx::COL_YELLOW : gfx::COL_WHITE;
        if (i == s_menuCursor) {
            gfx::drawText(66, 82 + i * 15, ">", gfx::COL_CYAN_BRIGHT);
        }
        gfx::drawText(78, 82 + i * 15, items[i], col);
    }

    gfx::drawTextCentered(144, "PRESS A / START", gfx::COL_GRAY_LIGHT);
}

static void renderCharSelect() {
    gfx::clear(gfx::COL_NAVY_DARK);
    gfx::drawTextCentered(12, "SELECIONAR CAPITULO", gfx::COL_GOLD);

    for (int i = 0; i < 3; ++i) {
        int y = 34 + i * 36;
        bool sel = (i == s_menuCursor);
        gfx::drawPanel(16, y, 208, 30, sel ? gfx::COL_NAVY : gfx::COL_UI_BG,
                       sel ? gfx::COL_YELLOW : gfx::COL_GRAY);
        gfx::drawHeroSprite(34, y + 18, i, 0, sel ? (s_frame >> 3) : 0, false, false);
        gfx::drawText(52, y + 6, CHAPTER_NAMES[i], sel ? gfx::COL_YELLOW : gfx::COL_WHITE);
        gfx::drawText(52, y + 17, HERO_NAMES[i], sel ? gfx::COL_CYAN_BRIGHT : gfx::COL_GRAY_LIGHT);
    }

    gfx::drawTextCentered(148, "[A] JOGAR   [B] VOLTAR", gfx::COL_GRAY_LIGHT);
}

static void renderControls() {
    gfx::clear(gfx::COL_NAVY_DARK);
    gfx::drawTextCentered(10, "CONTROLES GBA", gfx::COL_GOLD);
    gfx::drawPanel(14, 26, 212, 114);

    gfx::drawText(24, 34, "D-PAD  : MOVER 8 DIRECOES", gfx::COL_WHITE);
    gfx::drawText(24, 48, "BOTAO B: COMBO 3 GOLPES", gfx::COL_CYAN_BRIGHT);
    gfx::drawText(24, 62, "BOTAO A: ESQUIVA RAPIDA", gfx::COL_GREEN_LIGHT);
    gfx::drawText(24, 76, "BOTAO R: ESCUDO / PARRY", gfx::COL_YELLOW);
    gfx::drawText(24, 90, "BOTAO L: ULTIMATE (100%)", gfx::COL_MAGENTA);
    gfx::drawText(24, 104, "START  : PAUSA", gfx::COL_GRAY_LIGHT);
    gfx::drawText(24, 118, "SELECT : LIGAR/DESLIGAR SOM", gfx::COL_GRAY_LIGHT);

    gfx::drawTextCentered(146, "APERTE A OU B PARA VOLTAR", gfx::COL_GOLD);
}

void render() {
    if (s_state == STATE_TITLE) {
        renderTitle();
        return;
    }
    if (s_state == STATE_CHAR_SELECT) {
        renderCharSelect();
        return;
    }
    if (s_state == STATE_CONTROLS) {
        renderControls();
        return;
    }

    int ox = 0, oy = 0;
    if (s_shakeTimer > 0) {
        ox = rngRange(-2, 2);
        oy = rngRange(-2, 2);
    }

    renderArena(ox, oy);
    renderHUD();

    if (s_state == STATE_DIALOG) {
        gfx::drawPanel(8, 106, 224, 48);
        gfx::drawText(16, 112, s_dialogSpeaker, gfx::COL_GOLD);
        if (s_dialogIdx < s_dialogCount && s_dialogLines[s_dialogIdx]) {
            gfx::drawText(16, 126, s_dialogLines[s_dialogIdx], gfx::COL_WHITE);
        }
        if ((s_frame >> 4) & 1) {
            gfx::drawText(186, 142, "[A] >>", gfx::COL_CYAN_BRIGHT);
        }
    } else if (s_state == STATE_PAUSED) {
        gfx::drawPanel(54, 48, 132, 68);
        gfx::drawTextCentered(56, "PAUSADO", gfx::COL_GOLD);
        const char* pItems[3] = {
            "CONTINUAR",
            audio::isMuted() ? "SOM: OFF" : "SOM: ON",
            "MENU TITULO"
        };
        for (int i = 0; i < 3; ++i) {
            u8 c = (i == s_pauseCursor) ? gfx::COL_YELLOW : gfx::COL_WHITE;
            if (i == s_pauseCursor) gfx::drawText(66, 72 + i * 13, ">", gfx::COL_CYAN_BRIGHT);
            gfx::drawText(78, 72 + i * 13, pItems[i], c);
        }
    } else if (s_state == STATE_VICTORY) {
        gfx::drawPanel(28, 44, 184, 74);
        gfx::drawTextCentered(52, "CAPITULO CONCLUIDO!", gfx::COL_GOLD);
        gfx::drawTextCentered(68, CHAPTER_NAMES[s_chapter], gfx::COL_CYAN_BRIGHT);
        gfx::drawText(72, 84, "PONTOS:", gfx::COL_WHITE);
        gfx::drawNumber(120, 84, s_score, gfx::COL_YELLOW);
        gfx::drawTextCentered(102, s_chapter < 2 ? "[A] PROXIMO CAP." : "[A] MENU TITULO", gfx::COL_GREEN_LIGHT);
    } else if (s_state == STATE_GAMEOVER) {
        gfx::drawPanel(36, 48, 168, 66);
        gfx::drawTextCentered(58, "DERROTA!", gfx::COL_RED_BRIGHT);
        gfx::drawTextCentered(76, "[A] TENTAR NOVAMENTE", gfx::COL_YELLOW);
        gfx::drawTextCentered(92, "[B] MENU TITULO", gfx::COL_GRAY_LIGHT);
    }
}

} // namespace game
