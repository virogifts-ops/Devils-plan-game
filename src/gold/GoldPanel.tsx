import { useState, useSyncExternalStore } from 'react';
import { PieceIcon } from './GoldLayer';
import { GOLD_TEST, PIECES_NEEDED, getGold, goldEnabled, goldOnBonusWin, goldOnLevelClear, goldOnPrisonEscape, startTrial, subscribeGold, testClue, testGive, testKey, testReset } from './goldStore';

/** Sits above the trials. The vault message stays hidden until ten pieces are held. */
export function GoldPanel() {
  const gold = useSyncExternalStore(subscribeGold, getGold);
  const [confirm, setConfirm] = useState(false);
  if (!goldEnabled()) return null;
  return <div className="gold-panel">
    {gold.key && <div className="gold-held">🗝 KEY OF VICTORY HELD · ALL TRIALS OPEN</div>}
    {gold.pieces > 0 && <div className="gold-count"><PieceIcon className="gold-mini" /> {gold.pieces}</div>}
    {gold.pieces >= PIECES_NEEDED && !gold.trial && <div className="gold-message"><p>{gold.key ? 'The Key of Victory is yours. Collect ten more pieces whenever you want to replay the four vault chambers.' : 'Ten fragments of gold remember the shape of a door. Surrender every one, and you may stand before it. Fifteen minutes. Four chambers. One key.'}</p>
      {!confirm ? <button className="primary-button full" onClick={() => setConfirm(true)}>EXCHANGE MY PIECES</button>
        : <><p>All {gold.pieces} pieces will be spent, win or lose. The campaign clock is paused while you are inside. {gold.key ? 'Your existing key will remain yours if you fail.' : ''}</p><button className="primary-button full" onClick={() => { setConfirm(false); startTrial(); }}>ENTER THE GILDED VAULT</button><button className="subtle-button" onClick={() => setConfirm(false)}>NOT YET</button></>}
    </div>}
    {GOLD_TEST && <details className="gold-test"><summary>TESTER CONTROLS</summary><div>
      <button onClick={() => goldOnLevelClear({ stars: 5, firstClear: true, chapter: 1, chapterCleared: false, newChapter: false, allFive: false })}>Level clear</button>
      <button onClick={() => goldOnLevelClear({ stars: 5, firstClear: true, chapter: 1, chapterCleared: true, newChapter: true, allFive: true })}>Perfect chapter</button>
      <button onClick={goldOnBonusWin}>Bonus win</button>
      <button onClick={goldOnPrisonEscape}>Prison escape</button>
      <button onClick={() => testGive(PIECES_NEEDED)}>+{PIECES_NEEDED} pieces</button>
      <button onClick={testClue}>Show a clue</button>
      <button onClick={testKey}>Key animation</button>
      <button onClick={testReset}>Reset gold</button>
    </div></details>}
  </div>;
}
