#ifndef AUDIO_H
#define AUDIO_H

#include <tonc.h>

namespace audio {

void init();
void setMuted(bool muted);
bool isMuted();

void sfxMenuMove();
void sfxMenuConfirm();
void sfxSlash(int comboStep);
void sfxDash();
void sfxHitEnemy();
void sfxPlayerHurt();
void sfxParry();
void sfxUltimate();
void sfxVictory();

} // namespace audio

#endif // AUDIO_H
