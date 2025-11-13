import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Task, TaskStatus } from './task.entity';
import { Repository } from 'typeorm';
import { OrganizationsService } from '../organizations/dto/organizations.service';
import { OrgRole } from '../common/org-role.enum';
import { AuditService } from '../audit/audit.service';
import { UsersService } from '../users/users.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Organization } from '../organizations/organization.entity'; // Import Organization
import { User } from '../users/user.entity'; // Import User

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private taskRepo: Repository<Task>,
    private orgsService: OrganizationsService,
    private auditService: AuditService,
    private usersService: UsersService,
  ) {}

  async listTasksForOrg(userId: string, orgId: string) {
    await this.orgsService.ensureMembership(userId, orgId);

    return this.taskRepo.find({
      where: { organization: { id: orgId } },
      relations: ['assignee', 'createdBy'],
    });
  }

  async createTask(userId: string, orgId: string, dto: CreateTaskDto) {
    const membership = await this.orgsService.ensureMembership(userId, orgId);

    if (![OrgRole.ADMIN, OrgRole.OWNER].includes(membership.role)) {
      throw new ForbiddenException('Only ADMIN/OWNER can create tasks');
    }

    // Define partial entity objects to avoid 'as any'
    const orgPartial: Partial<Organization> = { id: orgId };
    const userPartial: Partial<User> = { id: userId };

    const task = this.taskRepo.create({
      title: dto.title,
      description: dto.description,
      status: dto.status || TaskStatus.OPEN,
      organization: orgPartial, // FIX 1: Use Partial<Organization>
      createdBy: userPartial, // FIX 2: Use Partial<User>
    });

    if (dto.assigneeId) {
      const assignee = await this.usersService.findById(dto.assigneeId);
      if (assignee) {
        task.assignee = assignee;
      }
    }

    const saved = await this.taskRepo.save(task);

    await this.auditService.log({
      actorId: userId,
      organizationId: orgId,
      entityType: 'TASK',
      entityId: saved.id,
      action: 'CREATE',
      metadata: { title: saved.title },
    });

    return saved;
  }

  async getTask(userId: string, orgId: string, taskId: string) {
    await this.orgsService.ensureMembership(userId, orgId);

    const task = await this.taskRepo.findOne({
      where: { id: taskId, organization: { id: orgId } },
      relations: ['assignee', 'createdBy'],
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async updateTask(
    userId: string,
    orgId: string,
    taskId: string,
    dto: UpdateTaskDto,
  ) {
    const membership = await this.orgsService.ensureMembership(userId, orgId);
    if (![OrgRole.ADMIN, OrgRole.OWNER].includes(membership.role)) {
      throw new ForbiddenException('Only ADMIN/OWNER can update tasks');
    }

    const task = await this.getTask(userId, orgId, taskId);

    if (dto.title !== undefined) task.title = dto.title;
    if (dto.description !== undefined) task.description = dto.description;
    if (dto.status !== undefined) task.status = dto.status;

    if (dto.assigneeId !== undefined) {
      if (!dto.assigneeId) {
        task.assignee = null;
      } else {
        const assignee = await this.usersService.findById(dto.assigneeId);
        if (assignee) task.assignee = assignee;
      }
    }

    const saved = await this.taskRepo.save(task);

    await this.auditService.log({
      actorId: userId,
      organizationId: orgId,
      entityType: 'TASK',
      entityId: saved.id,
      action: 'UPDATE',
      metadata: { updatedFields: dto },
    });

    return saved;
  }

  async deleteTask(userId: string, orgId: string, taskId: string) {
    const membership = await this.orgsService.ensureMembership(userId, orgId);
    if (![OrgRole.ADMIN, OrgRole.OWNER].includes(membership.role)) {
      throw new ForbiddenException('Only ADMIN/OWNER can delete tasks');
    }

    const task = await this.getTask(userId, orgId, taskId);

    await this.taskRepo.remove(task);

    await this.auditService.log({
      actorId: userId,
      organizationId: orgId,
      entityType: 'TASK',
      entityId: taskId,
      action: 'DELETE',
    });

    return { success: true };
  }
}
