import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Organization } from '../organizations/organization.entity';

@Entity()
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (user) => user.auditLogs, { eager: true })
  actor: User;

  @ManyToOne(() => Organization, (org) => org.auditLogs, {
    nullable: true,
    eager: true,
  })
  organization: Organization | null;

  @Column()
  entityType: string;

  @Column()
  entityId: string;

  @Column()
  action: string;

  @Column({ type: 'json', nullable: true })
  metadata?: unknown;

  @CreateDateColumn()
  timestamp: Date;
}