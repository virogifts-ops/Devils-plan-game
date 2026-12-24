/** Who is playing, read from the same storage keys the campaign uses. */
export function getAngelPlayer(): { name: string; variant: number; skin: number } {
  try {
    const name = localStorage.getItem('devils-plan-display-name') || '';
    const v = JSON.parse(localStorage.getItem('devils-plan-avatar') || '{}');
    return { name, variant: Number.isInteger(v.variant) ? v.variant : 0, skin: Number.isInteger(v.skin) ? v.skin : 0 };
  } catch {
    return { name: '', variant: 0, skin: 0 };
  }
}
