// Adaptive help: the game eases off when one trial keeps beating the player.
export const FREE_HINT_AFTER = 2;
export const EXTRA_TIME_AFTER = 3;
export const offersFreeHint = (fails: number, used: boolean) => fails >= FREE_HINT_AFTER && !used;
export const assistedTimeLimit = (baseSec: number, fails: number) => fails >= EXTRA_TIME_AFTER ? Math.round(baseSec * 1.5) : baseSec;
