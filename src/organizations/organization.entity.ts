import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { OrganizationMembership } from './organization-membership.entity';
import { Task } from '../tasks/task.entity';
import { AuditLog } from '../audit/audit-log.entity';

@Entity()
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @OneToMany(() => OrganizationMembership, (m) => m.organization)
  memberships: OrganizationMembership[];

  @OneToMany(() => Task, (t) => t.organization)
  tasks: Task[];

  @OneToMany(() => AuditLog, (log) => log.organization)
  auditLogs: AuditLog[];
}
