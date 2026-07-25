import { IsOptional, IsEnum, IsNumber, IsString } from 'class-validator';
import { ReviewerDecision } from '../enum/reviewer-decision.enum';
import { SubmissionStatus } from '../enum/submission-status.enum';

export class UpdateSubmissionDto {
  @IsEnum(SubmissionStatus)
  status!: SubmissionStatus;

  @IsOptional()
  @IsNumber()
  score?: number;

  @IsOptional()
  @IsEnum(ReviewerDecision)
  decision?: ReviewerDecision;

  @IsOptional()
  @IsString()
  reviewNote?: string;
}
