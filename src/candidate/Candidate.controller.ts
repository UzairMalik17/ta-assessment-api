import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { CandidateGuard } from '../common/guards/candidate.guard';
import type { CandidateRequest } from '../common/guards/candidate.guard';
import { CandidateService } from './Candidate.service';

@Controller('candidate')
export class CandidateController {
  constructor(private readonly candidateService: CandidateService) {}

  @Get('brief')
  @UseGuards(CandidateGuard)
  getBrief(@Req() req: CandidateRequest) {
    return this.candidateService.getBrief(req.candidate);
  }
}
