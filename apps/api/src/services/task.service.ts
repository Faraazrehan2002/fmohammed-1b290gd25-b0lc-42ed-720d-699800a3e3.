import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Task } from '../entities/task.entity';
import { Organization } from '../entities/organization.entity';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskResponseDto,
  Permission,
  RoleType,
  TaskStatus,
} from '@taskmgmt/data';
import { UserPayload } from '@taskmgmt/auth';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
  ) {}

  async create(
    createTaskDto: CreateTaskDto,
    user: UserPayload,
  ): Promise<TaskResponseDto> {
    try {
      const task = this.taskRepository.create({
        ...createTaskDto,
        organizationId: user.organizationId,
        createdById: user.id,
        status: createTaskDto.status || TaskStatus.TODO,
      });

      const savedTask = await this.taskRepository.save(task);
      return this.toResponseDto(savedTask);
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  async findAll(user: UserPayload): Promise<TaskResponseDto[]> {
    const accessibleOrgIds = await this.getAccessibleOrganizationIds(user);

    const tasks = await this.taskRepository.find({
      where: {
        organizationId: In(accessibleOrgIds),
      },
      relations: ['organization', 'createdBy'],
      order: { createdAt: 'DESC' },
    });

    return tasks.map((task) => this.toResponseDto(task));
  }

  async findOne(id: string, user: UserPayload): Promise<TaskResponseDto> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['organization', 'createdBy'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const accessibleOrgIds = await this.getAccessibleOrganizationIds(user);
    if (!accessibleOrgIds.includes(task.organizationId)) {
      throw new ForbiddenException('Access denied to this task');
    }

    return this.toResponseDto(task);
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    user: UserPayload,
  ): Promise<TaskResponseDto> {
    const task = await this.taskRepository.findOne({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const accessibleOrgIds = await this.getAccessibleOrganizationIds(user);
    if (!accessibleOrgIds.includes(task.organizationId)) {
      throw new ForbiddenException('Access denied to this task');
    }

    if (
      !user.permissions.includes(Permission.TASK_UPDATE) &&
      task.createdById !== user.id &&
      user.roleName !== RoleType.OWNER &&
      user.roleName !== RoleType.ADMIN
    ) {
      throw new ForbiddenException('Insufficient permissions to update this task');
    }

    Object.assign(task, updateTaskDto);
    const updatedTask = await this.taskRepository.save(task);
    return this.toResponseDto(updatedTask);
  }

  async remove(id: string, user: UserPayload): Promise<void> {
    const task = await this.taskRepository.findOne({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const accessibleOrgIds = await this.getAccessibleOrganizationIds(user);
    if (!accessibleOrgIds.includes(task.organizationId)) {
      throw new ForbiddenException('Access denied to this task');
    }

    if (
      !user.permissions.includes(Permission.TASK_DELETE) &&
      task.createdById !== user.id &&
      user.roleName !== RoleType.OWNER &&
      user.roleName !== RoleType.ADMIN
    ) {
      throw new ForbiddenException('Insufficient permissions to delete this task');
    }

    await this.taskRepository.remove(task);
  }

  private async getAccessibleOrganizationIds(
    user: UserPayload,
  ): Promise<string[]> {
    const orgIds: string[] = [user.organizationId];

    if (
      user.roleName === RoleType.OWNER ||
      user.roleName === RoleType.ADMIN
    ) {
      const childOrgs = await this.organizationRepository.find({
        where: { parentId: user.organizationId },
      });
      orgIds.push(...childOrgs.map((org) => org.id));
    }

    return orgIds;
  }

  private toResponseDto(task: Task): TaskResponseDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      category: task.category,
      organizationId: task.organizationId,
      createdById: task.createdById,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }
}
