import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { OrganizationMembership } from '../organizations/organization-membership.entity';
import { OrgRole } from '../common/org-role.enum'; 

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,

    @InjectRepository(OrganizationMembership)
    private membershipRepo: Repository<OrganizationMembership>,
  ) {}

  findByEmail(email: string) {
    return this.userRepo.findOne({ where: { email } });
  }

  findById(id: string) {
    return this.userRepo.findOne({ where: { id } });
  }

  getUserMemberships(userId: string) {
    return this.membershipRepo.find({
      where: { user: { id: userId } },
      relations: ['organization'],
    });
  }

  async create(data: Partial<User>): Promise<User> {
    const user = this.userRepo.create(data);
    return this.userRepo.save(user);
  }

  // 🔹 FIXED VERSION
  async createMembership(
    userId: string,
    orgId: string,
    role: OrgRole, // 👈 enum, not string
  ): Promise<OrganizationMembership> {
    const membership = this.membershipRepo.create({
      user: { id: userId } as any,           
      organization: { id: orgId } as any,    
      role,                                  
    });

    return this.membershipRepo.save(membership);
  }
}
