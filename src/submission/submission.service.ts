import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Submission } from './entity/submission.entity';
import {
  Between,
  Repository,
  MoreThanOrEqual,
  LessThanOrEqual,
  FindOperator,
  ILike,
  DataSource,
  FindOptionsWhere,
} from 'typeorm';
import { FilterSubmissionsDto } from './dto/filter-submission.dto';
import { Candidate } from '../candidate/entity/candidate.entity';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { SubmissionStatus } from './enum/submission-status.enum';
import { AuditLog } from '../common/auditLog/audit-log.entity';
import { UpdateSubmissionDto } from './dto/update-submission.dto';

@Injectable()
export class SubmissionService {
  constructor(
    @InjectRepository(Submission)
    private readonly submissionRepository: Repository<Submission>,
    private readonly dataSource: DataSource,
  ) {}

  async createSubmission(candidate: Candidate, payload: CreateSubmissionDto) {
    const existingSubmission = await this.submissionRepository.findOne({
      where: {
        candidateId: candidate.id,
        briefId: candidate.briefId,
      },
      relations: { candidate: true },
    });

    if (existingSubmission) {
      throw new ConflictException(
        'You have already submitted your work for this assessment brief.',
      );
    }

    return this.dataSource.transaction<Submission>(async (manager) => {
      const newSubmission = manager.create(Submission, {
        ...payload,
        candidateId: candidate.id,
        briefId: candidate.briefId,
        status: SubmissionStatus.PENDING,
        submissionDate: new Date(),
      });

      const savedSubmission = await manager.save<Submission>(newSubmission);

      const auditLog = manager.create(AuditLog, {
        action: 'SUBMISSION_CREATED',
        performedBy: candidate.id,
        performedByType: 'CANDIDATE',
        submissionId: savedSubmission.id,
        metadata: {
          link: savedSubmission.link,
          fileName: savedSubmission.fileName ?? null,
          timeTaken: savedSubmission.timeTaken,
        },
      });

      await manager.save<AuditLog>(auditLog);

      return savedSubmission;
    });
  }

  async filterSubmission(
    filterDto: FilterSubmissionsDto,
  ): Promise<{ data: Submission[]; meta: any }> {
    const {
      role,
      status,
      city,
      minScore,
      maxScore,
      startDate,
      endDate,
      page = 1,
      limit = 10,
    } = filterDto;

    const hasMinScore = minScore !== undefined && minScore !== null;
    const hasMaxScore = maxScore !== undefined && maxScore !== null;

    let scoreCondition: FindOperator<number> | undefined;
    if (hasMinScore && hasMaxScore) {
      scoreCondition = Between<number>(minScore, maxScore);
    } else if (hasMinScore) {
      scoreCondition = MoreThanOrEqual(minScore);
    } else if (hasMaxScore) {
      scoreCondition = LessThanOrEqual(maxScore);
    } else {
      scoreCondition = undefined;
    }

    let dateCondition: FindOperator<Date> | undefined;
    if (startDate && endDate) {
      dateCondition = Between(startDate, endDate);
    } else if (startDate) {
      dateCondition = MoreThanOrEqual(startDate);
    } else if (endDate) {
      dateCondition = LessThanOrEqual(endDate);
    } else {
      dateCondition = undefined;
    }

    const where: FindOptionsWhere<Submission> = {
      ...(role && { brief: { role } }),
      ...(status && { status }),
      ...(city && {
        brief: {
          city: ILike(`%${city}%`),
        },
      }),
      ...(scoreCondition && { score: scoreCondition }),
      ...(dateCondition && { submissionDate: dateCondition }),
    };

    const [data, total] = await this.submissionRepository.findAndCount({
      where,
      relations: {
        candidate: true,
        brief: true,
      },
      order: { submissionDate: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async reviewSubmission(
    submissionId: string,
    reviewerId: string,
    dto: UpdateSubmissionDto,
  ): Promise<Submission> {
    const submission = await this.submissionRepository.findOne({
      where: { id: submissionId },
    });

    if (!submission) {
      throw new NotFoundException('Submission not found.');
    }

    return this.dataSource.transaction(async (manager) => {
      submission.status = dto.status;
      if (dto.score !== undefined) submission.score = dto.score;
      if (dto.reviewNote !== undefined) submission.reviewNote = dto.reviewNote;

      Object.assign(submission, dto);
      const updatedSubmission = await manager.save(submission);

      const auditLog = manager.create(AuditLog, {
        action: 'SUBMISSION_REVIEWED',
        performedBy: reviewerId,
        performedByType: 'REVIEWER',
        submissionId: updatedSubmission.id,
        metadata: {
          newStatus: dto.status,
          score: dto.score ?? null,
          reviewNote: dto.reviewNote ?? null,
        },
      });

      await manager.save(auditLog);

      return updatedSubmission;
    });
  }
}
