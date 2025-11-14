import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Organization } from '../../organizations/organization.entity';
import { Repository } from 'typeorm';
import { OrganizationMembership } from '../organization-membership.entity';
import { UsersService } from '../../users/users.service';
import { OrgRole } from '../../common/org-role.enum';
import { AuditService } from '../../audit/audit.service';
import { User } from '../../users/user.entity'; // Assuming User entity is here

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private orgRepo: Repository<Organization>,
    @InjectRepository(OrganizationMembership)
    private membershipRepo: Repository<OrganizationMembership>,
    private usersService: UsersService,
    private auditService: AuditService,
  ) {}

  // --- NEW: Create Organization Method ---
  async createOrg(ownerId: string, orgName: string): Promise<Organization> {
  

    const owner = await this.usersService.findById(ownerId);
    if (!owner) {
      throw new NotFoundException(`Owner user not found.`);
    }

    const newOrg = this.orgRepo.create({ name: orgName });
    const savedOrg = await this.orgRepo.save(newOrg);

    const membership = this.membershipRepo.create({
      user: owner as User, // Cast to User entity type for type safety
      organization: savedOrg,
      role: OrgRole.OWNER,
    });
    await this.membershipRepo.save(membership);

    await this.auditService.log({
      actorId: ownerId,
      organizationId: savedOrg.id,
      entityType: 'ORGANIZATION',
      entityId: savedOrg.id,
      action: 'CREATE',
      metadata: { name: orgName },
    });

    return savedOrg;
  }

  async getUserOrgs(userId: string) {
    const memberships = await this.membershipRepo.find({
      where: { user: { id: userId } },
      relations: ['organization'],
    });
    return memberships.map((m) => m.organization);
  }

  async ensureMembership(userId: string, orgId: string) {
    const m = await this.membershipRepo.findOne({
      where: { user: { id: userId }, organization: { id: orgId } },
      relations: ['organization', 'user'],
    });
    if (!m) throw new NotFoundException('Not a member of this organization not a guard');
    return m;
  }

  async addMember(
    actorUserId: string,
    orgId: string,
    email: string,
    role: OrgRole,
  ) {
    const actorMembership = await this.ensureMembership(actorUserId, orgId);

    if (![OrgRole.OWNER, OrgRole.ADMIN].includes(actorMembership.role)) {
      throw new BadRequestException('Only OWNER/ADMIN can add members');
    }
    
    const organization = await this.orgRepo.findOneBy({ id: orgId });
    if (!organization) {
        throw new NotFoundException(`Organization with ID ${orgId} not found.`);
    }
    

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.membershipRepo.findOne({
      where: { user: { id: user.id }, organization: { id: orgId } },
    });
    if (existing) {
      throw new BadRequestException('User already a member');
    }

    // 1. Create Membership
    const membership = this.membershipRepo.create({
      user,
      organization: organization,
      role,
    });

    const saved = await this.membershipRepo.save(membership);

    // 2. Log Audit
    await this.auditService.log({
      actorId: actorUserId,
      organizationId: orgId,
      entityType: 'USER',
      entityId: user.id,
      action: 'ADD_USER',
      metadata: { role },
    });

    return saved;
  }
  async getMembers(requestingUserId: string, orgId: string) {
    await this.ensureMembership(requestingUserId, orgId);

    const memberships = await this.membershipRepo.find({
      where: { organization: { id: orgId } },
      relations: ['user'], 
    });

    return memberships.map((m) => ({
      id: m.id,
      email: (m.user as User).email,
      role: m.role,
    }));
  }
}