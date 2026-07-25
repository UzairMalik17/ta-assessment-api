import { Repository } from 'typeorm';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Candidate } from './entity/candidate.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brief } from './entity/brief.entity';

@Injectable()
export class CandidateService {
  constructor(
    @InjectRepository(Candidate)
    private readonly candidateRepository: Repository<Candidate>,

    @InjectRepository(Brief)
    private readonly briefRepository: Repository<Brief>,
  ) {}

  async getBrief(candidate: Candidate): Promise<Brief> {
    if (candidate.brief) {
      return candidate.brief;
    }

    const brief = await this.briefRepository.findOne({
      where: { id: candidate.briefId },
    });

    if (!brief) {
      throw new NotFoundException(
        'Assessment brief not found for this candidate',
      );
    }

    return brief;
  }

  async findById(id: string): Promise<Candidate> {
    const candidate = await this.candidateRepository.findOne({
      where: {
        id,
      },
    });

    if (!candidate) {
      throw new NotFoundException(`Candidate with ID "${id}" not found`);
    }
    return candidate;
  }
}
