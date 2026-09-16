export interface FuzzyMatchResult {
  matched: boolean;
  similarity: number;
  distance: number;
}

export class FuzzyMatcher {
  match(
    query: string,
    target: string,
    threshold = 0.7,
  ): FuzzyMatchResult {
    const normalizedQuery = this.normalize(query);
    const normalizedTarget = this.normalize(target);

    if (!normalizedQuery || !normalizedTarget) {
      return {
        matched: false,
        similarity: 0,
        distance: Infinity,
      };
    }

    if (normalizedQuery === normalizedTarget) {
      return {
        matched: true,
        similarity: 1,
        distance: 0,
      };
    }

    const distance = this.levenshtein(
      normalizedQuery,
      normalizedTarget,
    );

    const maxLength = Math.max(
      normalizedQuery.length,
      normalizedTarget.length,
    );

    const similarity = 1 - distance / maxLength;

    return {
      matched: similarity >= threshold,
      similarity,
      distance,
    };
  }

  private levenshtein(a: string, b: string): number {
    const previous = Array.from(
      { length: b.length + 1 },
      (_, index) => index,
    );

    for (let i = 1; i <= a.length; i++) {
      const current = [i];

      for (let j = 1; j <= b.length; j++) {
        const insertion = current[j - 1] + 1;
        const deletion = previous[j] + 1;

        const substitution =
          previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);

        current.push(
          Math.min(
            insertion,
            deletion,
            substitution,
          ),
        );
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