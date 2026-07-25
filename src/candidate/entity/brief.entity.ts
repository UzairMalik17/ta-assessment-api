import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Candidate } from './candidate.entity';
import { Submission } from '../../submission/entity/submission.entity';

@Entity('brief')
export class Brief {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column('text')
  content!: string;

  @Column()
  city!: string;

  @Column()
  role!: string;

  @OneToMany(() => Candidate, (c) => c.brief)
  candidates!: Candidate[];

  @OneToMany(() => Submission, (submission) => submission.brief)
  submissions!: Submission[];
}
