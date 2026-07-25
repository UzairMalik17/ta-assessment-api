import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Submission } from '../../submission/entity/submission.entity';
import { Brief } from './brief.entity';
@Entity('candidate')
export class Candidate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({
    unique: true,
  })
  email!: string;

  @Column()
  briefId!: string;

  @ManyToOne(() => Brief, (brief) => brief.candidates)
  @JoinColumn({ name: 'briefId' })
  brief!: Brief;

  @OneToMany(() => Submission, (submission) => submission.candidate)
  submissions!: Submission[];
}
