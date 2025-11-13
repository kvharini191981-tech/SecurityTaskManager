import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Organization } from '../organizations/organization.entity';
import { User } from '../users/user.entity';

export enum TaskStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

@Entity()
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'text', default: TaskStatus.OPEN })
  status: TaskStatus;

  @ManyToOne(() => Organization, (org) => org.tasks, { eager: true })
  organization: Organization;

  @ManyToOne(() => User, (user) => user.assignedTasks, {
    nullable: true,
    eager: true,
  })
  assignee: User | null;

  @ManyToOne(() => User, (user) => user.createdTasks, { eager: true })
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
