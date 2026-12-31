// Adaptive help: the game eases off when one trial keeps beating the player.
export const FREE_HINT_AFTER = 2;
export const EXTRA_TIME_AFTER = 3;
export const offersFreeHint = (fails: number, used: boolean) => fails >= FREE_HINT_AFTER && !used;
/** These games run their own countdown, so stretching the level timer would promise time they do not give. */
export const OWN_TIMER_GAMES = ['count-the-cubes', 'equation-pyramid', 'zombie-virus', 'montage', 'memory-poker'];
export const assistedTimeLimit = (baseSec: number, fails: number, gameId = '') =>
  fails >= EXTRA_TIME_AFTER && !OWN_TIMER_GAMES.includes(gameId) ? Math.round(baseSec * 1.5) : baseSec;
