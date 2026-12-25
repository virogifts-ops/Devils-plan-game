import { useMemo, useState } from 'react';
import { MAX_CRYPTOGRAM_TRIES } from './cryptogramConfig';
import { candidateWords, decodeWith, frequencies, generateCryptogram, lettersIn, plainFrequencies } from './cryptogram';
import { COMMON_WORDS } from './cryptogramWords';

type HintRef = { current: ((tier: 1 | 2 | 3) => string) | null };

export function CryptogramGame({ seed, onWin, onLose, hintRef }: { seed: number; onWin: () => void; onLose?: () => void; hintRef?: HintRef }) {
  const puzzle = useMemo(() => generateCryptogram(seed), [seed]);
  const cipherLetters = useMemo(() => lettersIn(puzzle.cipher), [puzzle]);
  const freq = useMemo(() => frequencies(puzzle.cipher), [puzzle]);
  const [guess, setGuess] = useState<Record<string, string>>(() => ({ ...puzzle.given }));
  const [undoStack, setUndoStack] = useState<Record<string, string>[]>([]);
  const [showTips, setShowTips] = useState(false);
  const [helperWord, setHelperWord] = useState<number | null>(null);
  const [selected, setSelected] = useState<string | null>(freq.find(f => !puzzle.given[f[0]])?.[0] ?? null);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('Three letters are already decoded to get you started. Read the tips below if you are not sure where to begin.');

  if (hintRef) {
    // Each hint decodes real letters for you (never the whole saying): the most common letters you do not have right yet.
    // The counts are cumulative, so a later hint still helps if you never typed in the earlier ones.
    const wrongOnes = plainFrequencies(puzzle.plain).map(([l]) => l).filter(l => guess[puzzle.key[l]] !== l);
    const list = (n: number) => wrongOnes.slice(0, n).map(l => `coded ${puzzle.key[l]} = ${l}`).join(', ');
    hintRef.current = tier => {
      if (!wrongOnes.length) return 'Every letter you have entered so far is correct. Fill in any empty coded letters, then press CHECK THE CODE.';
      const safeCount = Math.max(0, wrongOnes.length - 1);
      const revealCount = Math.min(safeCount, tier === 1 ? 2 : tier === 2 ? 4 : 6);
      return tier === 1
        ? `Two letters decoded: ${list(revealCount)}. Enter them and check which words begin to emerge.`
        : tier === 2
          ? `${revealCount} letters decoded: ${list(revealCount)}. The saying is about ${puzzle.theme}.`
          : `${revealCount} letters decoded: ${list(revealCount)}. At least one coded letter remains for you to solve.`;
    };
  }

  const lost = tries >= MAX_CRYPTOGRAM_TRIES && !done;
  const used = new Set(Object.values(guess));
  const filled = cipherLetters.every(l => guess[l]);
  const words = puzzle.cipher.split(' ');

  function assign(plainLetter: string) {
    if (done || lost || !selected) return;
    if (puzzle.given[selected]) { setMessage('That letter was given to you and is locked.'); return; }
    setUndoStack(stack => [...stack, { ...guess }]);
    setGuess(cur => {
      const next: Record<string, string> = {};
      for (const [c, p] of Object.entries(cur)) if (p !== plainLetter && c !== selected) next[c] = p; // one plain letter per cipher letter
      next[selected] = plainLetter;
      return next;
    });
    const order = freq.map(f => f[0]);
    const after = order.slice(order.indexOf(selected) + 1).find(l => !guess[l] && l !== selected) ?? order.find(l => !guess[l] && l !== selected) ?? selected;
    setSelected(after);
    setMessage('');
  }
  function applyWord(cipherWord: string, plainWord: string) {
    if (done || lost) return;
    setUndoStack(stack => [...stack, { ...guess }]);
    setGuess(cur => {
      const next: Record<string, string> = { ...cur };
      cipherWord.split('').forEach((c, i) => {
        if (puzzle.given[c]) return;
        for (const k of Object.keys(next)) if (next[k] === plainWord[i] && k !== c) delete next[k];
        next[c] = plainWord[i];
      });
      return next;
    });
    setMessage(`Tried ${plainWord}. If other words now look wrong, that guess was probably not right — clear a letter and try another.`);
  }
  function clearSelected() {
    if (done || lost || !selected || puzzle.given[selected]) return;
    setUndoStack(stack => [...stack, { ...guess }]);
    setGuess(cur => { const next = { ...cur }; delete next[selected]; return next; });
  }
  function undo() {
    if (done || lost || undoStack.length === 0) return;
    setGuess({ ...undoStack[undoStack.length - 1] });
    setUndoStack(stack => stack.slice(0, -1));
    setMessage('Undone. Your previous letter or word-helper action has been restored.');
  }
  function check() {
    if (!filled || done || lost) return;
    const decoded = decodeWith(puzzle.cipher, guess);
    if (decoded === puzzle.plain) {
      setDone(true);
      setMessage('Decoded. The message reads: ' + puzzle.plain + '.');
      onWin();
      return;
    }
    const mine = cipherLetters.filter(l => !puzzle.given[l]);
    const right = mine.filter(l => guess[l] === Object.keys(puzzle.key).find(k => puzzle.key[k] === l)).length;
    const n = tries + 1;
    setTries(n);
    setMessage(n >= MAX_CRYPTOGRAM_TRIES ? 'The code stays locked. Too many wrong answers.' : `Not yet — ${right} of your ${mine.length} guesses are correct. ${MAX_CRYPTOGRAM_TRIES - n} wrong check${MAX_CRYPTOGRAM_TRIES - n === 1 ? '' : 's'} left.`);
    if (n >= MAX_CRYPTOGRAM_TRIES) onLose?.();
  }

  return <div style={{ maxWidth: 480, margin: '0 auto' }}>
    <p className="instruction">Decode the hidden saying. Each letter of the alphabet was swapped for a different one — the same swap everywhere. Tap a coded letter (all copies light up), then tap the letter you think it is.</p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 18px', justifyContent: 'center', margin: '16px 0' }} aria-label="Coded message">
      {words.map((word, wi) => <div key={wi} style={{ display: 'flex', gap: 3 }}>
        {word.split('').map((ch, ci) => {
          const isSel = selected === ch;
          const g = guess[ch];
          return <button key={ci} onClick={() => !done && !lost && setSelected(ch)} aria-label={`Coded letter ${ch}${g ? `, guessed ${g}` : ''}`}
            style={{ width: 24, padding: '3px 0', textAlign: 'center', border: '1px solid ' + (isSel ? 'var(--gold)' : '#5a5050'), background: isSel ? '#351416' : '#1b1717', borderRadius: 3, color: '#eee5d7' }}>
            <span style={{ display: 'block', font: "10px 'DM Mono',monospace", color: '#a09890' }}>{ch}</span>
            <span style={{ display: 'block', font: "700 16px 'DM Mono',monospace", minHeight: 20, color: done || puzzle.given[ch] ? '#d6c9b0' : 'var(--gold)' }}>{g ?? '·'}</span>
          </button>;
        })}
      </div>)}
    </div>
    <div style={{ border: '1px solid #4a4040', borderRadius: 5, padding: 10, margin: '6px 0 10px' }}>
      <div style={{ font: "10px 'DM Mono',monospace", letterSpacing: 1.5, color: 'var(--gold)', marginBottom: 8 }}>WORD HELPER · TAP A CODED WORD TO SEE WORDS THAT COULD FIT IT</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {words.map((w, wi) => <button key={wi} onClick={() => setHelperWord(helperWord === wi ? null : wi)} disabled={done || lost}
          style={{ padding: '5px 8px', border: '1px solid ' + (helperWord === wi ? 'var(--gold)' : '#5a5050'), background: helperWord === wi ? '#351416' : '#1b1717', borderRadius: 3, color: '#eee5d7', font: "12px 'DM Mono',monospace", letterSpacing: 1 }}>
          {w.split('').map(c => guess[c] ?? '·').join('')}<span style={{ color: '#8a8279', marginLeft: 6 }}>{w}</span></button>)}
      </div>
      {helperWord !== null && words[helperWord] && (() => {
        const w = words[helperWord];
        const options = candidateWords(w, guess, COMMON_WORDS);
        return <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 11, color: '#a09890', marginBottom: 6 }}>{w.length}-letter word{w.length === 1 ? '' : ' (same letter pattern and consistent with your guesses)'}:</div>
          {options.length === 0
            ? <div style={{ fontSize: 12, color: '#c9c1b6' }}>No common word fits. One of your earlier guesses may be wrong — try clearing a letter.</div>
            : <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{options.map(o => <button key={o} className="secondary-button" style={{ padding: '7px 10px' }} onClick={() => applyWord(w, o)}>{o}</button>)}</div>}
        </div>;
      })()}
    </div>
    <button className="subtle-button" onClick={() => setShowTips(v => !v)} aria-expanded={showTips}>{showTips ? 'HIDE' : 'SHOW'} TIPS: WHERE TO START</button>
    {showTips && <div style={{ border: '1px solid #4a4040', borderRadius: 5, padding: 12, margin: '6px 0 12px', fontSize: 12, lineHeight: 1.7, color: '#c9c1b6', textAlign: 'left' }}>
      <strong>1 · Use the three green letters.</strong> They are decoded for you everywhere in the message. Look at the words they sit in.<br />
      <strong>2 · Find the busiest coded letter.</strong> It is listed under the keypad, and is probably E, T, A or O.<br />
      <strong>3 · Study short words.</strong> A one-letter word is A or I. Common two-letter words: OF, TO, IN, IS, IT, BE, AS, AT, NO, ON, OR. Common three-letter words: THE, AND, BUT, ONE, NOT, YOU, ARE.<br />
      <strong>4 · Use the pattern.</strong> THE is three different letters where the middle one is probably H; a word like ALL or SEE has a repeated letter. No letter ever stands for itself.<br />
      <strong>5 · Use the WORD HELPER.</strong> Tap any coded word and it lists real words that fit its pattern and your guesses so far. Tap one to try it.<br />
      <strong>6 · Guess, then look.</strong> A good guess makes other words readable. If a word turns into nonsense, clear the letter and try another.
    </div>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9,1fr)', gap: 5, margin: '8px 0' }}>
      {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => <button key={l} onClick={() => assign(l)} disabled={done || lost || !selected}
        style={{ height: 40, border: '1px solid #534949', borderRadius: 3, background: used.has(l) ? '#262121' : '#342e2e', color: used.has(l) ? '#7f776f' : '#eee5d7', font: "16px 'DM Mono',monospace" }}>{l}</button>)}
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, letterSpacing: 1, margin: '6px 0 12px', color: '#a09890', fontFamily: "'DM Mono',monospace" }}>
      <span>MOST COMMON CODED LETTERS: {freq.slice(0, 5).map(([l, n]) => `${l}×${n}`).join('  ')}</span>
    </div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button className="secondary-button undo-button" style={{ flex: 1, padding: 12 }} onClick={undo} disabled={done || lost || undoStack.length === 0}>UNDO LAST ACTION</button>
      <button className="secondary-button" style={{ flex: 1, padding: 12 }} onClick={clearSelected} disabled={done || lost}>CLEAR THIS LETTER</button>
      <button className="primary-button" style={{ flex: 2 }} onClick={check} disabled={!filled || done || lost}>CHECK THE CODE</button>
    </div>
    <p className="instruction" aria-live="polite">{message}</p>
    <div style={{ textAlign: 'center', fontSize: 10, letterSpacing: 1, color: '#a09890', fontFamily: "'DM Mono',monospace" }}>WRONG CHECKS: {tries} / {MAX_CRYPTOGRAM_TRIES}</div>
  </div>;
}
