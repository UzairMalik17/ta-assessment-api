import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Recruiter } from './entity/recruiter.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RecruiterService {
  constructor(
    @InjectRepository(Recruiter)
    private readonly recruiterRepository: Repository<Recruiter>,
  ) {}

  async findById(id: string): Promise<Recruiter> {
    const recruiter = await this.recruiterRepository.findOne({
      where: {
        id,
      },
    });

    if (!recruiter) {
      throw new NotFoundException(`Recruiter with ID "${id}" not found`);
    }
    return recruiter;
  }
}
