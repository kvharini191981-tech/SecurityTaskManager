import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { OrganizationMembership } from '../organizations/organization-membership.entity';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, OrganizationMembership])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
