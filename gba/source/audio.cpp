#include "audio.h"

namespace audio {

static bool s_muted = false;

void init() {
    REG_SNDSTAT = SSTAT_ENABLE;
    REG_SNDDMGCNT = SDMG_BUILD_LR(SDMG_SQR1 | SDMG_NOISE, 7);
    REG_SNDDSCNT = SDS_DMG100;
}

void setMuted(bool muted) {
    s_muted = muted;
    if (s_muted) {
        REG_SNDDMGCNT = 0;
    } else {
        REG_SNDDMGCNT = SDMG_BUILD_LR(SDMG_SQR1 | SDMG_NOISE, 7);
    }
}

bool isMuted() {
    return s_muted;
}

static void playSqr1(u16 sweep, u16 cnt, u16 freq) {
    if (s_muted) return;
    REG_SND1SWEEP = sweep;
    REG_SND1CNT = cnt;
    REG_SND1FREQ = freq | SFREQ_RESET;
}

static void playNoise(u16 cnt, u16 freq) {
    if (s_muted) return;
    REG_SND4CNT = cnt;
    REG_SND4FREQ = freq | SFREQ_RESET;
}

static constexpr u16 sweepBuild(u16 time, u16 dir, u16 shift) {
    return static_cast<u16>(((time & 7) << 4) | ((dir & 1) << 3) | (shift & 7));
}

static constexpr u16 SWEEP_OFF = 0x0008;

void sfxMenuMove() {
    playSqr1(
        SWEEP_OFF,
        SSQR_DUTY1_2 | SSQR_ENV_BUILD(8, 0, 1),
        1650
    );
}

void sfxMenuConfirm() {
    playSqr1(
        sweepBuild(1, 0, 3),
        SSQR_DUTY1_2 | SSQR_ENV_BUILD(12, 0, 2),
        1500
    );
}

void sfxSlash(int comboStep) {
    u16 base = static_cast<u16>(1400 + comboStep * 140);
    playSqr1(
        sweepBuild(1, 1, 2),
        SSQR_DUTY1_4 | SSQR_ENV_BUILD(10, 0, 1),
        base
    );
}

void sfxDash() {
    playNoise(
        SSQR_ENV_BUILD(9, 0, 1),
        0x0024
    );
}

void sfxHitEnemy() {
    playNoise(
        SSQR_ENV_BUILD(12, 0, 1),
        0x0042
    );
}

void sfxPlayerHurt() {
    playSqr1(
        sweepBuild(2, 1, 4),
        SSQR_DUTY1_2 | SSQR_ENV_BUILD(14, 0, 2),
        900
    );
}

void sfxParry() {
    playSqr1(
        sweepBuild(1, 0, 2),
        SSQR_DUTY1_8 | SSQR_ENV_BUILD(14, 0, 3),
        1800
    );
}

void sfxUltimate() {
    playSqr1(
        sweepBuild(3, 0, 2),
        SSQR_DUTY1_2 | SSQR_ENV_BUILD(15, 0, 5),
        1200
    );
    playNoise(
        SSQR_ENV_BUILD(13, 0, 4),
        0x0054
    );
}

void sfxVictory() {
    playSqr1(
        sweepBuild(2, 0, 2),
        SSQR_DUTY1_2 | SSQR_ENV_BUILD(13, 0, 5),
        1550
    );
}

} // namespace audio
