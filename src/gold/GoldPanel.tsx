import { isFinaleTester } from '../finale';
import { useState, useSyncExternalStore } from 'react';
import { PieceIcon } from './GoldLayer';
import { PIECES_NEEDED, getGold, goldEnabled, isGoldTester, goldOnBonusWin, goldOnLevelClear, goldOnPrisonEscape, exchangePiecesForLives, startTrial, subscribeGold, testClue, testGive, testKey, testReset } from './goldStore';
import { curseForGreed, liftCurse } from '../curse/curseStore';
import { testReaper } from '../reaper/reaperStore';

/** Sits above the trials. The vault message stays hidden until ten pieces are held. */
export function GoldPanel({ onExchangePieces, onOpenFinale, onPreviewVictory }: { onExchangePieces: () => void; onOpenFinale: () => void; onPreviewVictory: (kind: 'crown' | 'wings') => void }) {
  const gold = useSyncExternalStore(subscribeGold, getGold);
  const [confirm, setConfirm] = useState(false);
  if (!goldEnabled()) return null;
  return <div className="gold-panel">
    {gold.key && <div className="gold-held">🗝 HEAVEN’S KEY HELD{isFinaleTester() ? ' · ALL TRIALS OPEN' : ''}</div>}
    {gold.pieces > 0 && <div className="gold-count"><PieceIcon className="gold-mini" /> {gold.pieces}</div>}
    {gold.pieces >= PIECES_NEEDED && !gold.trial && <div className="gold-message"><p>{gold.key ? 'You already hold the Heaven’s Key. You can still exchange pieces for lives or replay the secret levels.' : 'You have ten gold pieces. Choose a guaranteed life reward or risk them in the secret levels for a chance to win the Heaven’s Key and unlock the campaign.'}</p>
      {!confirm ? <div className="gold-choice-buttons"><button className="primary-button full" onClick={() => { if (exchangePiecesForLives()) onExchangePieces(); }}>EXCHANGE 10 PIECES FOR 5 LIVES</button><button className="primary-button full" onClick={() => setConfirm(true)}>PLAY SECRET LEVELS · BIG PRIZE</button></div>
        : <><p>Ten pieces will be spent to enter. You have 15 minutes to clear all four secret levels. If you fail, the ten pieces are not returned. {gold.key ? 'Your existing Heaven’s Key will remain yours.' : ''}</p><button className="primary-button full" onClick={() => { setConfirm(false); startTrial(); }}>ENTER THE SECRET LEVELS</button><button className="subtle-button" onClick={() => setConfirm(false)}>GO BACK</button></>}
    </div>}
    {isGoldTester() && <details className="gold-test"><summary>TESTER CONTROLS</summary><div>
      <button onClick={() => goldOnLevelClear({ stars: 5, firstClear: true, chapter: 1, chapterCleared: false, newChapter: false, allFive: false })}>Level clear</button>
      <button onClick={() => goldOnLevelClear({ stars: 5, firstClear: true, chapter: 1, chapterCleared: true, newChapter: true, allFive: true })}>Perfect chapter</button>
      <button onClick={goldOnBonusWin}>Bonus win</button>
      <button onClick={goldOnPrisonEscape}>Prison escape</button>
      <button onClick={curseForGreed}>Curse me</button>
      <button onClick={liftCurse}>Lift curse</button>
      <button onClick={testReaper}>Grim Reaper’s Trial</button>
      <button onClick={() => testGive(PIECES_NEEDED)}>+{PIECES_NEEDED} pieces</button>
      <button onClick={testClue}>Show a clue</button>
      <button onClick={testKey}>Key animation</button>
      <button onClick={testReset}>Reset gold</button>
      <button onClick={onOpenFinale}>Open final level</button>
      <button onClick={() => onPreviewVictory('crown')}>Preview crown ending</button><button onClick={() => onPreviewVictory('wings')}>Preview Heaven’s Key ending</button>
    </div></details>}
  </div>;
}
