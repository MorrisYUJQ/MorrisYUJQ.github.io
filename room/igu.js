// Only single, short W09 calls. Keys are original take IDs, not array offsets.
const levels = {2:.786, 3:.869, 4:.493, 5:1, 6:.989, 9:1, 12:.756};

export function iguCalls(random = Math.random) {
  let remaining = [], last;
  return () => {
    if (!remaining.length) {
      remaining = Object.keys(levels);
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
      // Draw from the end. Never repeat the most recent take across rounds.
      if (remaining.at(-1) === last) {
        const j = Math.floor(random() * (remaining.length - 1));
        remaining[remaining.length - 1] = remaining[j];
        remaining[j] = last;
      }
    }
    last = remaining.pop();
    const id = last.padStart(4, '0');
    return {src: 'sound/igu/w09_' + id + '.wav', volume: levels[last]};
  };
}
