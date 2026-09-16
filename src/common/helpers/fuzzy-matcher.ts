export interface FuzzyMatchResult {
  matched: boolean;
  similarity: number;
  distance: number;
}

export class FuzzyMatcher {
  match(
    query: string,
    target: string,
    threshold = 0.88,
  ): FuzzyMatchResult {
    const normalizedQuery = this.normalize(query);
    const normalizedTarget = this.normalize(target);

    if (!normalizedQuery || !normalizedTarget) {
      return { matched: false, similarity: 0, distance: Infinity };
    }

    if (normalizedQuery === normalizedTarget) {
      return { matched: true, similarity: 1, distance: 0 };
    }

    const similarity = this.jaroWinkler(normalizedQuery, normalizedTarget);
    const distance = this.levenshtein(normalizedQuery, normalizedTarget);

    return {
      matched: similarity >= threshold,
      similarity,
      distance,
    };
  }

  private jaroWinkler(a: string, b: string): number {
    const jaro = this.jaro(a, b);

    // Winkler boost: reward strings that share a leading prefix,
    // since that's the strongest signal for "same name, minor typo".
    const prefixLength = this.commonPrefixLength(a, b, 4);
    const scalingFactor = 0.1;

    return jaro + prefixLength * scalingFactor * (1 - jaro);
  }

  private jaro(a: string, b: string): number {
    if (a === b) return 1;

    const aLen = a.length;
    const bLen = b.length;
    if (aLen === 0 || bLen === 0) return 0;

    const matchWindow = Math.max(0, Math.floor(Math.max(aLen, bLen) / 2) - 1);

    const aMatches = new Array(aLen).fill(false);
    const bMatches = new Array(bLen).fill(false);

    let matches = 0;

    for (let i = 0; i < aLen; i++) {
      const start = Math.max(0, i - matchWindow);
      const end = Math.min(i + matchWindow + 1, bLen);

      for (let j = start; j < end; j++) {
        if (bMatches[j] || a[i] !== b[j]) continue;
        aMatches[i] = true;
        bMatches[j] = true;
        matches++;
        break;
      }
    }

    if (matches === 0) return 0;

    let transpositions = 0;
    let k = 0;

    for (let i = 0; i < aLen; i++) {
      if (!aMatches[i]) continue;
      while (!bMatches[k]) k++;
      if (a[i] !== b[k]) transpositions++;
      k++;
    }

    transpositions = transpositions / 2;

    return (
      (matches / aLen + matches / bLen + (matches - transpositions) / matches) / 3
    );
  }

  private commonPrefixLength(a: string, b: string, maxPrefix: number): number {
    const limit = Math.min(maxPrefix, a.length, b.length);
    let i = 0;
    while (i < limit && a[i] === b[i]) i++;
    return i;
  }

  private levenshtein(a: string, b: string): number {
    const previous = Array.from({ length: b.length + 1 }, (_, index) => index);

    for (let i = 1; i <= a.length; i++) {
      const current = [i];

      for (let j = 1; j <= b.length; j++) {
        const insertion = current[j - 1] + 1;
        const deletion = previous[j] + 1;
        const substitution = previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);

        current.push(Math.min(insertion, deletion, substitution));
      }

      for (let j = 0; j < current.length; j++) {
        previous[j] = current[j];
      }
    }

    return previous[b.length];
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}