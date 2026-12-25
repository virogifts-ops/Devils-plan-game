/** Campaign game IDs handled by the NewCampaignGame component and its result callbacks. */
export const NEW_CAMPAIGN_GAME_IDS = [
  'knights-tour','count-the-cubes','count-the-cubes-hard','cooperative-puzzle','equation-pyramid','magic-square-49','laying-grass','treasure-island','the-heist','big-or-small','equation-traffic-light','knights-route','hall-of-mirrors','colour-block-jam','gyul-hap','weight-of-words','prison-break','death-room-gauntlet','bagh-chal','nine-mens-morris','wall-go','halloween-monster','hexagon','blind-gomoku','montage','cursed-grid','zombie-virus','cryptogram','seven-sentinels','gauntlet-two','perfect-sequence','impostor','colour-conspiracy','memory-dealer','domino-code','dealers-grid','entanglement','turning-rings','star-trail','feather-fall','devils-plan-finale'
] as const;

/** NewCampaignGame IDs whose loss result is consumed by GameView. */
export const NEW_CAMPAIGN_GAME_LOSS_IDS = [
  'count-the-cubes','count-the-cubes-hard','laying-grass','treasure-island','the-heist','big-or-small','equation-traffic-light','knights-route','hall-of-mirrors','colour-block-jam','gyul-hap','weight-of-words','prison-break','death-room-gauntlet','bagh-chal','nine-mens-morris','wall-go','halloween-monster','hexagon','blind-gomoku','montage','cursed-grid','zombie-virus','cryptogram','time-attack-sudoku','equation-pyramid','cooperative-puzzle','magic-square-49','gauntlet-two','perfect-sequence','impostor','colour-conspiracy','memory-dealer','domino-code','dealers-grid','entanglement','turning-rings','star-trail','feather-fall','devils-plan-finale'
] as const;

/** Games rendered by the original engine modules directly in GameView. */
export const LEGACY_CAMPAIGN_GAME_IDS = [
  'fragments-of-memory','color-link','secret-code','higher-or-lower','number-wall','word-tower','scale-game','mini-sudoku','divine-test','virus-game','lights-out','rules-race','secret-number','count-the-rectangles','zoo','black-box','balance-mancala','memory-poker'
] as const;

/** These games charge lives at the point of each mistake, so their final failure must not charge a second life. */
export const CAMPAIGN_GAMES_WITH_PER_MISTAKE_LIFE_COST = [
  'fragments-of-memory', 'higher-or-lower', 'prison-break', 'seven-sentinels'
] as const;

export function campaignFailureLifeCost(gameId: string): 0 | 1 {
  return (CAMPAIGN_GAMES_WITH_PER_MISTAKE_LIFE_COST as readonly string[]).includes(gameId) ? 0 : 1;
}

export function campaignFailureUsesCurrentLifeCount(gameId: string): boolean {
  return campaignFailureLifeCost(gameId) === 0;
}
