import {
  Controller,
  Post,
  UseGuards,
  Req,
  Body,
  Query,
  Get,
  Patch,
  Param,
} from '@nestjs/common';
import { CandidateGuard } from '../common/guards/candidate.guard';
import type { CandidateRequest } from '../common/guards/candidate.guard';
import type { RecruiterRequest } from '../common/guards/recruiter.guard';
import { SubmissionService } from './submission.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { RecruiterGuard } from '../common/guards/recruiter.guard';
import { FilterSubmissionsDto } from './dto/filter-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';

@Controller('submission')
export class SubmissionController {
  constructor(private readonly submissionService: SubmissionService) {}

  @Post()
  @UseGuards(CandidateGuard)
  getAssessment(
    @Req() req: CandidateRequest,
    @Body() body: CreateSubmissionDto,
  ) {
    return this.submissionService.createSubmission(req.candidate, body);
  }

  @Get()
  @UseGuards(RecruiterGuard)
  getSubmission(@Query() query: FilterSubmissionsDto) {
    return this.submissionService.filterSubmission(query);
  }

  @Patch(':id')
  @UseGuards(RecruiterGuard)
  updateSubmission(
    @Param('id') id: string,
    @Req() req: RecruiterRequest,
    @Body() payload: UpdateSubmissionDto,
  ) {
    return this.submissionService.reviewSubmission(
      id,
      req.recruiter.id,
      payload,
    );
  }
}
