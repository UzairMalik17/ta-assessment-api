import { DataSource } from 'typeorm';
import { AppDataSource } from '../data-source';

// Import Entities
import { Brief } from '../../candidate/entity/brief.entity';
import { Candidate } from '../../candidate/entity/candidate.entity';
import { Recruiter } from '../../recruiter/entity/recruiter.entity';
import { Submission } from '../../submission/entity/submission.entity';
import { AuditLog } from '../../common/auditLog/audit-log.entity';

// Import Enums
import { SubmissionStatus } from '../../submission/enum/submission-status.enum';
import { ReviewerDecision } from '../../submission/enum/reviewer-decision.enum';

export async function runSeed(dataSource: DataSource) {
  console.log('🌱 Starting Database Seeding...');

  // Repositories
  const briefRepo = dataSource.getRepository(Brief);
  const candidateRepo = dataSource.getRepository(Candidate);
  const recruiterRepo = dataSource.getRepository(Recruiter);
  const submissionRepo = dataSource.getRepository(Submission);
  const auditRepo = dataSource.getRepository(AuditLog);

  console.log('Inserting Recruiters...');
  const recruiters = recruiterRepo.create([
    {
      name: 'Sarah Jenkins',
      email: 'sarah.jenkins@techfirm.com',
      password: 'password123',
    },
    {
      name: 'Alex Rivera',
      email: 'alex.rivera@techfirm.com',
      password: 'password123',
    },
  ]);
  const savedRecruiters = await recruiterRepo.save(recruiters);

  console.log('Inserting Briefs...');
  const briefs = briefRepo.create([
    {
      title: 'Full-Stack Node.js & React Assessment',
      content:
        'Build a real-time collaborative task board with JWT auth, NestJS backend, and WebSockets.',
      city: 'Lahore',
      role: 'Full-Stack Developer',
    },
    {
      title: 'Senior Frontend Architecture Assessment',
      content:
        'Implement a dynamic dashboard with complex filters, state management, and accessible components.',
      city: 'Karachi',
      role: 'Backend Engineer',
    },
    {
      title: 'Backend Systems & Microservices Brief',
      content:
        'Design an event-driven architecture using NestJS, RabbitMQ, and PostgreSQL with TypeORM.',
      city: 'Islamabad',
      role: 'Frontend Developer',
    },
  ]);
  const savedBriefs = await briefRepo.save(briefs);

  console.log('Inserting Candidates...');
  const candidates = candidateRepo.create([
    {
      name: 'Zaid Khan',
      email: 'zaid.khan@example.com',
      briefId: savedBriefs[0].id,
    },
    {
      name: 'Ayesha Ahmed',
      email: 'ayesha.ahmed@example.com',
      briefId: savedBriefs[0].id,
    },
    {
      name: 'Bilal Hassan',
      email: 'bilal.hassan@example.com',
      briefId: savedBriefs[1].id,
    },
    {
      name: 'Fatima Malik',
      email: 'fatima.malik@example.com',
      briefId: savedBriefs[2].id,
    },
  ]);
  const savedCandidates = await candidateRepo.save(candidates);

  console.log('Inserting Submissions...');
  const submissions = submissionRepo.create([
    {
      candidateId: savedCandidates[0].id,
      briefId: savedBriefs[0].id,
      link: 'https://github.com/zaidkhan/node-react-assessment',
      fileName: 'submission_zaid_v1.zip',
      timeTaken: '450', // in minutes
      notes: 'Implemented additional Redis caching layer.',
      challenges: 'Handling token refreshment concurrently.',
      status: SubmissionStatus.PENDING,
      score: 92,
      submissionDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
      decision: ReviewerDecision.ACCEPTED,
      reviewNote: 'Exceptional code structure and clear database schema.',
    },
    {
      candidateId: savedCandidates[1].id,
      briefId: savedBriefs[0].id,
      link: 'https://github.com/ayesha-a/nestjs-taskboard',
      fileName: 'ayesha_solution.pdf',
      timeTaken: '360',
      notes: 'Included automated Docker Compose setup.',
      challenges: 'Configuring WebSocket gateway CORS.',
      status: SubmissionStatus.PENDING,
      score: undefined,
      submissionDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1), // 1 day ago
      decision: ReviewerDecision.PENDING,
      reviewNote: undefined,
    },
    {
      candidateId: savedCandidates[2].id,
      briefId: savedBriefs[1].id,
      link: 'https://github.com/bilalh/react-dashboard-solution',
      fileName: 'frontend_submission.zip',
      timeTaken: '280',
      notes: 'Used TailwindCSS and React Query.',
      challenges: 'Optimizing re-renders on large dataset table.',
      status: SubmissionStatus.PENDING,
      score: 78,
      submissionDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
      decision: ReviewerDecision.REJECTED,
      reviewNote: 'Good UI, but missed state management requirements.',
    },
  ]);
  const savedSubmissions = await submissionRepo.save(submissions);

  console.log('Inserting Audit Logs...');
  const auditLogs = auditRepo.create([
    {
      action: 'SUBMISSION_CREATED',
      performedBy: savedCandidates[0].id,
      performedByType: 'CANDIDATE',
      submissionId: savedSubmissions[0].id,
      metadata: {
        link: savedSubmissions[0].link,
        timeTaken: savedSubmissions[0].timeTaken,
      },
    },
    {
      action: 'SUBMISSION_REVIEWED',
      performedBy: savedRecruiters[0].id,
      performedByType: 'REVIEWER',
      submissionId: savedSubmissions[0].id,
      metadata: {
        score: 92,
        decision: ReviewerDecision.ACCEPTED,
        reviewNote: 'Exceptional code structure.',
      },
    },
  ]);
  await auditRepo.save(auditLogs);

  console.log('✅ Database Seeding Complete!');
}

async function main() {
  try {
    await AppDataSource.initialize();
    await runSeed(AppDataSource);
    await AppDataSource.destroy();
  } catch (error) {
    console.error('❌ Error during seeding execution:', error);
    process.exit(1);
  }
}

main();
