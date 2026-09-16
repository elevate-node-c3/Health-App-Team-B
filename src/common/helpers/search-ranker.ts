export enum MatchType {
  EXACT = 4,
  PREFIX = 3,
  CONTAINS = 2,
  FUZZY = 1,
}

export interface SearchCandidate {
  doctorId: string;
  name: string;
  specialty?: string;
  similarity: number;
  matchType: MatchType;
}

export class SearchRanker {
  rank(
    candidates: SearchCandidate[],
  ): SearchCandidate[] {
    return [...candidates].sort((a, b) => {
      const matchDifference =
        b.matchType - a.matchType;

      if (matchDifference !== 0) {
        return matchDifference;
      }

      const similarityDifference =
        b.similarity - a.similarity;

      if (similarityDifference !== 0) {
        return similarityDifference;
      }

      return a.name.localeCompare(
        b.name,
        undefined,
        { sensitivity: 'base' },
      );
    });
  }
}