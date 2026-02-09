// Simple, fast string hash (djb2 variant) — not cryptographic but stable for cache invalidation
export function hashString(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h) ^ str.charCodeAt(i);
  }
  return (h >>> 0).toString(16);
}

export function stableStringify(obj: unknown): string {
  // deterministic stringify by sorting keys
  const seen = new WeakSet();
  const helper = (value: any): any => {
    if (value && typeof value === 'object') {
      if (seen.has(value)) return null;
      seen.add(value);
      if (Array.isArray(value)) return value.map(helper);
      return Object.keys(value)
        .sort()
        .reduce((acc: any, k) => {
          acc[k] = helper(value[k]);
          return acc;
        }, {});
    }
    return value;
  };
  return JSON.stringify(helper(obj));
}

export function hashObject(obj: unknown): string {
  return hashString(stableStringify(obj));
}
