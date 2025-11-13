import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  Unique,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Organization } from './organization.entity';
import { OrgRole } from '../common/org-role.enum';

@Entity()
@Unique(['user', 'organization'])
export class OrganizationMembership {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.memberships, { eager: true })
  user: User;

  @ManyToOne(() => Organization, (org) => org.memberships, { eager: true })
  organization: Organization;

  @Column({
    type: 'text',
  })
  role: OrgRole;
}
