import { Injectable, OnModuleInit } from '@nestjs/common';
import { Trie } from '@common/helpers/trie';
import { FuzzyMatcher } from '@common/helpers/fuzzy-matcher';
import { SearchRanker, SearchCandidate, MatchType } from '@common/helpers/search-ranker';
import { DoctorRepository } from '@database/models/doctor/doctor.repository';
import { Doctor } from '@database/models';
import { FilterDoctorDTO } from './dto/filter-doctor.dto';


interface DoctorIndexEntry {
  doctorId: string;
  name: string;
  specialty?: string;
}


@Injectable()
export class DoctorService implements OnModuleInit {
  private readonly trie = new Trie();
  private readonly fuzzyMatcher = new FuzzyMatcher();
  private readonly ranker = new SearchRanker();
  private readonly doctorIndex = new Map<string, DoctorIndexEntry>();

  constructor(private readonly doctorRepository: DoctorRepository) {}

  async onModuleInit(): Promise<void> {
    const doctors = await this.loadAllDoctors();
    console.log('Doctors loaded for indexing:', doctors.length);

    for (const doctor of doctors) {
      this.indexDoctor({
        doctorId: doctor.id,
        name: doctor.fullName,
        specialty: doctor.subspecialties,
      });
    }
  }

  private async loadAllDoctors(): Promise<Doctor[]> {
    const all: Doctor[] = [];
    const limit = 100;
    let page = 1;

    while (true) {
      const batch = await this.doctorRepository.getAll({}, {}, { page, limit });
      all.push(...batch);

      if (batch.length < limit) break; // last page
      page++;
    }

    return all;
  }

  indexDoctor(entry: DoctorIndexEntry): void {
    this.doctorIndex.set(entry.doctorId, entry);

    // Index the full name (for "John Smith" typed in full)
    this.trie.insert(entry.name, entry.doctorId);

    // Also index each individual token (first name, last name, etc.)
    const tokens = entry.name.trim().split(/\s+/);
    for (const token of tokens) {
      this.trie.insert(token, entry.doctorId);
    }
  }

  removeFromIndex(entry: DoctorIndexEntry): void {
    this.doctorIndex.delete(entry.doctorId);

    this.trie.remove(entry.name, entry.doctorId);

    const tokens = entry.name.trim().split(/\s+/);
    for (const token of tokens) {
      this.trie.remove(token, entry.doctorId);
    }
  }

  searchDoctor(searchTerm: string): SearchCandidate[] {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return [];

    const candidates = new Map<string, SearchCandidate>();

    // 1. Prefix matches via the trie (full name OR any individual token)
    const prefixIds = this.trie.searchPrefix(term);
    for (const doctorId of prefixIds) {
      const entry = this.doctorIndex.get(doctorId);
      if (!entry) continue;

      const lowerName = entry.name.toLowerCase();
      const matchType =
        lowerName === term
          ? MatchType.EXACT
          : lowerName.startsWith(term)
            ? MatchType.PREFIX
            : MatchType.CONTAINS; // matched a token, not the start of the full name

      candidates.set(doctorId, {
        doctorId,
        name: entry.name,
        specialty: entry.specialty,
        similarity: 1,
        matchType,
      });
    }

    // 2. Fuzzy fallback for typos — check full name AND each token
    for (const [doctorId, entry] of this.doctorIndex) {
      if (candidates.has(doctorId)) continue;

      const tokens = [entry.name, ...entry.name.trim().split(/\s+/)];
      let best: { similarity: number } | null = null;

      for (const token of tokens) {
        const result = this.fuzzyMatcher.match(term, token);
        if (result.matched && (!best || result.similarity > best.similarity)) {
          best = result;
        }
      }

      if (best) {
        candidates.set(doctorId, {
          doctorId,
          name: entry.name,
          specialty: entry.specialty,
          similarity: best.similarity,
          matchType: MatchType.FUZZY,
        });
      }
    }

    return this.ranker.rank([...candidates.values()]);
  }

 async filterList(dto: FilterDoctorDTO) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;

    // Pass the resolved values so the repository and the meta always agree
    const [doctors, total] = await this.doctorRepository.findFiltered({
      ...dto,
      page,
      limit,
    });

    return {
      data: doctors,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  
}