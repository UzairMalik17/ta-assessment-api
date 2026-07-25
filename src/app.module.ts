import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { databaseConfig } from './database/database.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonAuthModule } from './common/auth/common-auth.module';
import { CandidateController } from './candidate/Candidate.controller';
import { SubmissionController } from './submission/submission.controller';
import { CandidateService } from './candidate/Candidate.service';
import { SubmissionService } from './submission/submission.service';
import { AuditLogModule } from './common/auditLog/audit-log.module';
import { RecruiterService } from './recruiter/recruiter.service';
import { Candidate } from './candidate/entity/candidate.entity';
import { Brief } from './candidate/entity/brief.entity';
import { Recruiter } from './recruiter/entity/recruiter.entity';
import { Submission } from './submission/entity/submission.entity';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      ...databaseConfig,
      autoLoadEntities: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),
    TypeOrmModule.forFeature([Candidate, Brief, Recruiter, Submission]),
    CommonAuthModule,
    AuditLogModule,
  ],
  controllers: [AppController, CandidateController, SubmissionController],
  providers: [
    AppService,
    CandidateService,
    SubmissionService,
    RecruiterService,
  ],
})
export class AppModule {}
