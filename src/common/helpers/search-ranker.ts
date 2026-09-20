export enum MatchType {
  EXACT = 6, // name equals the term
  PREFIX = 5, // name starts with the term
  CONTAINS = 4, // a name token starts with the term
  SPECIALTY_EXACT = 3, // specialty equals the term ("cardiology")
  SPECIALTY_PREFIX = 2, // specialty starts with / a specialty word starts with the term ("cardio")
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
  rank(candidates: SearchCandidate[]): SearchCandidate[] {
    return [...candidates].sort((a, b) => {
      const matchDifference = b.matchType - a.matchType;

      if (matchDifference !== 0) {
        return matchDifference;
      }

      const similarityDifference = b.similarity - a.similarity;

      if (similarityDifference !== 0) {
        return similarityDifference;
      }

      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
  }
}
