import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from '../../organizations/organization.entity';
import { OrganizationMembership } from '../../organizations/organization-membership.entity';
import { OrganizationsService } from './organizations.service';
import { OrganizationsController } from '../../organizations/organizations.controller';
import { UsersModule } from '../../users/users.module';
import { AuditModule } from '../../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Organization, OrganizationMembership]),
    UsersModule,
    AuditModule,
  ],
  providers: [OrganizationsService],
  controllers: [OrganizationsController],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}
