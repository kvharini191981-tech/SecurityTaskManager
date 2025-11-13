import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrgRoleGuard } from '../common/org-role.guard';
import { Roles } from '../common/roles.decorator';
import { OrgRole } from '../common/org-role.enum';
import { CurrentUser } from '../common/get-user.decorator';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

// Define the interface for the user object placed in the request by the JWT Strategy
interface CurrentUserPayload {
  userId: string;
  email: string;
  name: string;
  memberships: Array<{ orgId: string; role: string }>;
}

@Controller('orgs/:orgId/tasks')
@UseGuards(JwtAuthGuard, OrgRoleGuard)
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get()
  async list(
    @CurrentUser() user: CurrentUserPayload, // FIX
    @Param('orgId') orgId: string,
  ) {
    return this.tasksService.listTasksForOrg(user.userId, orgId);
  }

  @Post()
  @Roles(OrgRole.ADMIN, OrgRole.OWNER)
  async create(
    @CurrentUser() user: CurrentUserPayload, // FIX
    @Param('orgId') orgId: string,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.createTask(user.userId, orgId, dto);
  }

  @Get(':taskId')
  async getOne(
    @CurrentUser() user: CurrentUserPayload, // FIX
    @Param('orgId') orgId: string,
    @Param('taskId') taskId: string,
  ) {
    return this.tasksService.getTask(user.userId, orgId, taskId);
  }

  @Put(':taskId')
  @Roles(OrgRole.ADMIN, OrgRole.OWNER)
  async update(
    @CurrentUser() user: CurrentUserPayload, // FIX
    @Param('orgId') orgId: string,
    @Param('taskId') taskId: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.updateTask(user.userId, orgId, taskId, dto);
  }

  @Delete(':taskId')
  @Roles(OrgRole.ADMIN, OrgRole.OWNER)
  async remove(
    @CurrentUser() user: CurrentUserPayload, // FIX
    @Param('orgId') orgId: string,
    @Param('taskId') taskId: string,
  ) {
    return this.tasksService.deleteTask(user.userId, orgId, taskId);
  }
}
