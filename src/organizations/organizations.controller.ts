import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { OrganizationsService } from '../organizations/dto/organizations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrgRoleGuard } from '../common/org-role.guard';
import { Roles } from '../common/roles.decorator';
import { OrgRole } from '../common/org-role.enum';
import { CurrentUser } from '../common/get-user.decorator';
import { AddMemberDto } from './dto/add-member.dto';
import { CreateOrgDto } from './dto/createorg.dto';


interface CurrentUserPayload {
  sub: string; 
  email: string;
  name: string;
  memberships: Array<{ orgId: string; role: string }>;
}

@Controller('orgs')
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private orgsService: OrganizationsService) {}

  @Post()
  async createOrg(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateOrgDto) {
    return this.orgsService.createOrg(user.sub, dto.name);
  }

  @Get()
  async myOrgs(@CurrentUser() user: CurrentUserPayload) { 
    return this.orgsService.getUserOrgs(user.sub);
  }

  @Post(':orgId/members')
  @UseGuards(OrgRoleGuard)
  @Roles(OrgRole.ADMIN, OrgRole.OWNER)
  async addMember(
    @CurrentUser() user: CurrentUserPayload,
    @Param('orgId') orgId: string,
    @Body() dto: AddMemberDto,
  ) {
    return this.orgsService.addMember(user.sub, orgId, dto.email, dto.role);
  }
  @Get(':orgId/members')
  @UseGuards(OrgRoleGuard)
  @Roles(OrgRole.ADMIN, OrgRole.OWNER, OrgRole.MEMBER)
  async getMembers(
    @CurrentUser() user: CurrentUserPayload,
    @Param('orgId') orgId: string,
  ) {
    return this.orgsService.getMembers(user.sub, orgId);
  }
}