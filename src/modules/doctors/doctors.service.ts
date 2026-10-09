import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { Trie } from '@common/helpers/trie';
import { FuzzyMatcher } from '@common/helpers/fuzzy-matcher';
import { SearchRanker, SearchCandidate, MatchType } from '@common/helpers/search-ranker';
import { FilterDoctorDto } from './dto';
import { Doctor } from './doctor.entity';
import { DoctorsRepository } from './doctors.repository';
import { DoctorSpecialization } from '@common/enums';

// This is a lightweight representation of a doctor used by the search engine
// instead of keeping the entire doctor, we only keep the fields we need.
interface DoctorIndexEntry {
  doctorId: string;
  name: string;
  specialty?: string;
}

@Injectable()
export class DoctorsService implements OnModuleInit {
  private readonly trie = new Trie(); // Indexes doctor names
  private readonly specialtyTrie = new Trie(); // Indexes doctor specialties
  private readonly fuzzyMatcher = new FuzzyMatcher();
  private readonly ranker = new SearchRanker();

  //This allows you to quickly retrieve the doctor after the Trie gives you the ID.
  private readonly doctorIndex = new Map<string, DoctorIndexEntry>();

  constructor(private readonly doctorRepository: DoctorsRepository) {}

  private static readonly STOP_WORDS = new Set(['and', 'of', 'the']);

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

  async onModuleInit(): Promise<void> {
    const doctors = await this.loadAllDoctors();
    console.log('Doctors loaded for indexing:', doctors.length);

    for (const doctor of doctors) {
      this.indexDoctor({
        doctorId: doctor.id,
        name: doctor.fullName,
        specialty: doctor.specialization,
      });
    }

    console.log(
      'Sample:',
      doctors.slice(0, 3).map((d) => [d.fullName, d.specialization]),
    );
  }

  // Keep the strongest match if a doctor is found more than once
  private addCandidate(map: Map<string, SearchCandidate>, candidate: SearchCandidate): void {
    const existing = map.get(candidate.doctorId);
    if (
      !existing ||
      candidate.matchType > existing.matchType ||
      (candidate.matchType === existing.matchType && candidate.similarity > existing.similarity)
    ) {
      map.set(candidate.doctorId, candidate);
    }
  }

  private tokenize(value: string): string[] {
    const trimmed = value.trim();

    // trims white spaces and splits the string into words, filtering out stop words
    const words = trimmed.split(/\s+/).filter((w) => !DoctorsService.STOP_WORDS.has(w.toLowerCase()));
    return [...new Set([trimmed, ...words])].filter(Boolean);
  }

  indexDoctor(entry: DoctorIndexEntry): void {
    this.doctorIndex.set(entry.doctorId, entry); // Add doctor index entry in our map

    for (const token of this.tokenize(entry.name)) {
      this.trie.insert(token, entry.doctorId);
    }

    if (entry.specialty) {
      for (const token of this.tokenize(entry.specialty)) {
        this.specialtyTrie.insert(token, entry.doctorId);
      }
    }
  }

  

  removeFromIndex(entry: DoctorIndexEntry): void {
    this.doctorIndex.delete(entry.doctorId);

    for (const token of this.tokenize(entry.name)) {
      this.trie.remove(token, entry.doctorId);
    }

    if (entry.specialty) {
      for (const token of this.tokenize(entry.specialty)) {
        this.specialtyTrie.remove(token, entry.doctorId);
      }
    }
  }

  getSpecialties() {
    const counts = new Map<string, number>();
    for (const e of this.doctorIndex.values()) {
      if (e.specialty) counts.set(e.specialty, (counts.get(e.specialty) ?? 0) + 1);
    }
    return Object.values(DoctorSpecialization)
      .map((name) => ({ name, doctorCount: counts.get(name) ?? 0 }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  searchBySpecialty(specialization: DoctorSpecialization): SearchCandidate[] {
    return this.ranker.rank(
      [...this.doctorIndex.values()]
        .filter((e) => e.specialty === specialization)
        .map((e) => ({
          doctorId: e.doctorId,
          name: e.name,
          specialty: e.specialty,
          similarity: 1,
          matchType: MatchType.SPECIALTY_EXACT,
        })),
    );
  }

  private collectCandidates(term: string): Map<string, SearchCandidate> {
    const candidates = new Map<string, SearchCandidate>();

    // 1. Name prefix matches
    for (const doctorId of this.trie.searchPrefix(term)) {
      const entry = this.doctorIndex.get(doctorId);
      if (!entry) continue;

      const lowerName = entry.name.toLowerCase();
      const matchType =
        lowerName === term ? MatchType.EXACT : lowerName.startsWith(term) ? MatchType.PREFIX : MatchType.CONTAINS;

      this.addCandidate(candidates, {
        doctorId,
        name: entry.name,
        specialty: entry.specialty,
        similarity: 1,
        matchType,
      });
    }

    // 2. Specialty prefix matches
    for (const doctorId of this.specialtyTrie.searchPrefix(term)) {
      const entry = this.doctorIndex.get(doctorId);
      if (!entry?.specialty) continue;

      const matchType = entry.specialty.toLowerCase() === term ? MatchType.SPECIALTY_EXACT : MatchType.SPECIALTY_PREFIX;

      this.addCandidate(candidates, {
        doctorId,
        name: entry.name,
        specialty: entry.specialty,
        similarity: 1,
        matchType,
      });
    }

    // 3. Fuzzy fallback: name and specialty tokens
    for (const [doctorId, entry] of this.doctorIndex) {
      if (candidates.has(doctorId)) continue;

      const tokens = [...this.tokenize(entry.name), ...(entry.specialty ? this.tokenize(entry.specialty) : [])];

      let best: { similarity: number } | null = null;
      for (const token of tokens) {
        const result = this.fuzzyMatcher.match(term, token);
        if (result.matched && (!best || result.similarity > best.similarity)) best = result;
      }

      if (best) {
        this.addCandidate(candidates, {
          doctorId,
          name: entry.name,
          specialty: entry.specialty,
          similarity: best.similarity,
          matchType: MatchType.FUZZY,
        });
      }
    }

    return candidates;
  }

  searchDoctor(searchTerm: string): SearchCandidate[] {
    const term = searchTerm?.toLowerCase().trim() ?? '';
    if (term.length < 2) {
      throw new BadRequestException('Search term must be at least 2 characters long');
    }

    const merged = this.collectCandidates(term);
    const hits = new Map<string, number>();

    const words = [...new Set(term.split(/\s+/).filter((w) => w.length >= 2 && !DoctorsService.STOP_WORDS.has(w)))];

    if (words.length > 1) {
      for (const word of words) {
        for (const [id, candidate] of this.collectCandidates(word)) {
          this.addCandidate(merged, candidate);
          hits.set(id, (hits.get(id) ?? 0) + 1);
        }
      }
    }

    const results = this.ranker
      .rank([...merged.values()])
      .sort((a, b) => (hits.get(b.doctorId) ?? 0) - (hits.get(a.doctorId) ?? 0));

    if (results.length === 0) {
      throw new NotFoundException(`No doctors found matching "${searchTerm.trim()}"`);
    }
    return results;
  }

  getTopDoctors() {
    return this.doctorRepository.getTopDoctors();
  }

  getUpcomingAppointment(userId: string) {
    return this.doctorRepository.getUpcomingAppointment(userId);
  }

  async filterList(dto: FilterDoctorDto) {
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

  async getDoctorProfile(doctorId: string) {
    return this.doctorRepository.getDoctorProfile(doctorId);
  }

  async getDoctorAvailability(doctorId: string, clinicId: string, from: string, to: string) {
    return this.doctorRepository.getDoctorAvailability(doctorId, clinicId, from, to);
  }


  async findOneById(id: string) {
    const doctor = await this.doctorRepository.getOne({ id });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return doctor;
  }


  async getAvailability( specialty: DoctorSpecialization,date: string ){
    this.doctorRepository.getAvailability(specialty , date )
  }


}


