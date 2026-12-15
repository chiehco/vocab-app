import { resolve } from 'node:path';
import type { Plugin } from 'vite';

// Review records are for source audits and tests. Only the card data belongs
// in the installed app. Run before Vite converts JSON into JavaScript.
export function omitCardApprovals() {
  const directory = resolve('src/features/vocabulary').replaceAll('\\', '/') + '/';
  return {
    name: 'omit-card-approvals',
    apply: 'build',
    enforce: 'pre',
    transform(this: void, code, id) {
      const path = id.replaceAll('\\', '/');
      if (!path.startsWith(directory) || !/^[^/?#]+Cards\.json$/.test(path.slice(directory.length))) return;

      const cards = JSON.parse(code);
      if (!Array.isArray(cards)) throw new Error(`Expected a card array in ${id}`);
      for (const card of cards) {
        if (!card || typeof card !== 'object' || Array.isArray(card)) {
          throw new Error(`Invalid card in ${id}`);
        }
        delete card.approval;
      }
      return { code: JSON.stringify(cards), map: null };
    },
    // Also inspect emitted chunks. A renamed or moved registry bypasses the
    // filename filter above. Leave curriculum approvalSource records intact.
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk' && /\bpairApproved(?:\\?["'])?\s*:/.test(file.code)) {
          this.error('Unexpected pairApproved field in ' + file.fileName);
        }
      }
    },
  } satisfies Plugin;
}
