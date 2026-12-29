// Two small habits people expect from any app, applied everywhere at once.
import './motion.css';

/** The keyboard's Enter or Go key presses the button that sits beside the answer box. */
function submitOnEnter(event: KeyboardEvent) {
  const input = event.target;
  if (event.key !== 'Enter' || event.defaultPrevented || !(input instanceof HTMLInputElement) || input.form) return;
  const button = input.parentElement?.querySelector<HTMLButtonElement>('button.primary-button:not(:disabled),button.ag-button:not(:disabled)');
  if (button) { event.preventDefault(); button.click(); }
}

/** A new hint is brought into view, so it is never read out from behind the top bar. */
function showNewHints(changes: MutationRecord[]) {
  for (const change of changes) for (const node of change.addedNodes) {
    if (!(node instanceof HTMLElement)) continue;
    const hint = node.matches('.hint-notice') ? node : node.querySelector('.hint-notice');
    hint?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

document.addEventListener('keydown', submitOnEnter);
new MutationObserver(showNewHints).observe(document.body, { childList: true, subtree: true });
