export const wordBankPosChoices = ['n.', 'v.', 'adj.', 'adv.'] as const;
export type WordBankPos = typeof wordBankPosChoices[number];

// Keep authored POS labels unchanged. Only map explicitly supported verb aliases.
// Shared by classification and (after integration) reviewed-content admission.
export function parseWordBankPos(label: unknown): WordBankPos[] {
  if (typeof label !== 'string') throw new Error('Unsupported word bank POS label');
  const parts = label.split('/').map(part => part.trim()).map(part =>
    part === 'vt.' || part === 'vi.' ? 'v.' : part);
  if (parts.some(part => !wordBankPosChoices.includes(part as WordBankPos))) {
    throw new Error('Unsupported word bank POS label');
  }
  return [...new Set(parts)] as WordBankPos[];
}
