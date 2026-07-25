import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { SubmissionStatus } from '../enum/submission-status.enum';
import { ReviewerDecision } from '../enum/reviewer-decision.enum';
import { Candidate } from '../../candidate/entity/candidate.entity';
import { Brief } from '../../candidate/entity/brief.entity';

@Entity('submission')
export class Submission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    nullable: true,
  })
  link!: string;

  @Column({
    nullable: true,
  })
  fileName!: string;

  @Column({
    nullable: true,
  })
  timeTaken!: string;

  @Column({
    nullable: true,
  })
  notes!: string;

  @Column({
    nullable: true,
  })
  challenges!: string;

  @Column({
    type: 'enum',
    enum: SubmissionStatus,
    default: SubmissionStatus.PENDING,
  })
  status!: SubmissionStatus;

  @Column({
    nullable: true,
  })
  score?: number;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  submissionDate?: Date;

  @Column({
    type: 'enum',
    enum: ReviewerDecision,
    default: ReviewerDecision.PENDING,
  })
  decision!: ReviewerDecision;

  @Column({
    nullable: true,
  })
  reviewNote!: string;

  @Column({
    type: 'uuid',
  })
  candidateId!: string;

  @ManyToOne(() => Candidate, (candidate) => candidate.submissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'candidateId' })
  candidate!: Candidate;

  @Column()
  briefId!: string;

  @ManyToOne(() => Brief, (brief) => brief.submissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'briefId' })
  brief!: Brief;
}
