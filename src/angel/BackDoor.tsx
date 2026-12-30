// The secret back door to Heaven's Gate: three taps on "The Trials". It plays the gate's trials but never lets anyone into Heaven.
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { playSound } from '../audio';
import { claimBackDoor } from '../gold/goldStore';
import { PieceIcon } from '../gold/GoldLayer';
import { closeBackDoor, openBackDoor } from './angelStore';
import './backdoor.css';

const Doors = ({ closing }: { closing?: boolean }) => <div className={`bd-doorway ${closing ? 'closing' : ''}`} aria-hidden="true">
  <div className="bd-light" />
  <div className="bd-door left"><i /></div>
  <div className="bd-door right"><i /></div>
</div>;

export function BackDoorFound({ onClose }: { onClose: () => void }) {
  useEffect(() => { playSound('win'); }, []);
  return createPortal(<div className="bd-overlay" role="dialog" aria-modal="true" aria-labelledby="bd-title"><div className="bd-card">
    <Doors />
    <small>SOMETHING CREAKS OPEN</small>
    <h2 id="bd-title">You’ve found a secret back door to Heaven’s Gate</h2>
    <p>This is not the true way to enter heaven, but it will allow you to play the trials of Heaven’s Gate.</p>
    <p className="bd-reward">Complete all three and 2 puzzle pieces are yours. This door works only once in each campaign.</p>
    <button className="primary-button" onClick={() => { onClose(); openBackDoor(); }}>SLIP THROUGH THE DOOR</button>
    <button className="bd-later" onClick={onClose}>NOT NOW</button>
  </div></div>, document.body);
}

export function BackDoorDone({ keyQualified = false }: { keyQualified?: boolean }) {
  useEffect(() => { playSound('win'); }, []);
  // The pieces are handed over on the way out, so their discovery animation plays on the Devil's board.
  return createPortal(<div className="bd-overlay" role="dialog" aria-modal="true" aria-labelledby="bd-done-title"><div className="bd-card">
    <Doors closing />
    <small>THE BACK DOOR SWINGS SHUT</small>
    <h2 id="bd-done-title">Well done</h2>
    {keyQualified ? <><p>You hold the Key to Heaven, and by completing these trials you have unlocked Heaven’s Gate.</p><p>Complete the rest of the Devil’s Plan and you will be able to proceed straight into Heaven. You will not need to complete the Gate trials again.</p></> : <p>Come back with the true key and you’ll get into heaven.</p>}
    <div className="bd-pieces" aria-label="2 puzzle pieces"><PieceIcon /><PieceIcon /></div>
    <button className="primary-button" onClick={() => { closeBackDoor(); claimBackDoor(); }}>{keyQualified ? 'RETURN TO THE DEVIL’S PLAN' : 'TAKE 2 PIECES AND RETURN'}</button>
  </div></div>, document.body);
}
