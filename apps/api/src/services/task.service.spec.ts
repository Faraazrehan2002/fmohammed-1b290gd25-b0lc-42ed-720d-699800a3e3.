import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TaskService } from './task.service';
import { Task } from '../entities/task.entity';
import { Organization } from '../entities/organization.entity';
import { Permission, RoleType, TaskStatus } from '@taskmgmt/data';
import { UserPayload } from '@taskmgmt/auth';

describe('TaskService', () => {
  let service: TaskService;
  let taskRepository: Repository<Task>;
  let organizationRepository: Repository<Organization>;

  const mockTaskRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockOrganizationRepository = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskService,
        {
          provide: getRepositoryToken(Task),
          useValue: mockTaskRepository,
        },
        {
          provide: getRepositoryToken(Organization),
          useValue: mockOrganizationRepository,
        },
      ],
    }).compile();

    service = module.get<TaskService>(TaskService);
    taskRepository = module.get<Repository<Task>>(getRepositoryToken(Task));
    organizationRepository = module.get<Repository<Organization>>(
      getRepositoryToken(Organization),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a task with user organization and id', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'test@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_CREATE],
      };

      const createTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
        category: 'Work',
        status: TaskStatus.TODO,
      };

      const savedTask: Task = {
        id: 'task-id',
        title: 'Test Task',
        description: 'Test Description',
        category: 'Work',
        status: TaskStatus.TODO,
        organizationId: 'org-id',
        createdById: 'user-id',
        organization: null as any,
        createdBy: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskRepository.create.mockReturnValue(savedTask);
      mockTaskRepository.save.mockResolvedValue(savedTask);

      const result = await service.create(createTaskDto, user);

      expect(mockTaskRepository.create).toHaveBeenCalledWith({
        ...createTaskDto,
        organizationId: 'org-id',
        createdById: 'user-id',
        status: TaskStatus.TODO,
      });
      expect(result).toEqual({
        id: 'task-id',
        title: 'Test Task',
        description: 'Test Description',
        category: 'Work',
        status: TaskStatus.TODO,
        organizationId: 'org-id',
        createdById: 'user-id',
        createdAt: savedTask.createdAt,
        updatedAt: savedTask.updatedAt,
      });
    });
  });

  describe('findAll', () => {
    it('should return tasks from user organization only for Viewer', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'viewer@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.VIEWER,
        permissions: [Permission.TASK_READ],
      };

      const tasks: Task[] = [
        {
          id: 'task-1',
          title: 'Task 1',
          description: 'Description',
          category: 'Work',
          status: TaskStatus.TODO,
          organizationId: 'org-id',
          createdById: 'user-id',
          organization: null as any,
          createdBy: null as any,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockOrganizationRepository.find.mockResolvedValue([]);
      mockTaskRepository.find.mockResolvedValue(tasks);

      const result = await service.findAll(user);

      expect(mockTaskRepository.find).toHaveBeenCalledWith({
        where: { organizationId: expect.anything() },
        relations: ['organization', 'createdBy'],
        order: { createdAt: 'DESC' },
      });
      expect(result).toHaveLength(1);
    });

    it('should return tasks from user and child organizations for Owner/Admin', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'owner@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_READ],
      };

      const childOrgs: Organization[] = [
        {
          id: 'child-org-1',
          name: 'Child Org 1',
          parentId: 'org-id',
          parent: null as any,
          children: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const tasks: Task[] = [
        {
          id: 'task-1',
          title: 'Task 1',
          description: 'Description',
          category: 'Work',
          status: TaskStatus.TODO,
          organizationId: 'org-id',
          createdById: 'user-id',
          organization: null as any,
          createdBy: null as any,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockOrganizationRepository.find.mockResolvedValue(childOrgs);
      mockTaskRepository.find.mockResolvedValue(tasks);

      const result = await service.findAll(user);

      expect(mockOrganizationRepository.find).toHaveBeenCalledWith({
        where: { parentId: 'org-id' },
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('findOne', () => {
    it('should return task if user has access', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'test@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_READ],
      };

      const task: Task = {
        id: 'task-id',
        title: 'Test Task',
        description: 'Description',
        category: 'Work',
        status: TaskStatus.TODO,
        organizationId: 'org-id',
        createdById: 'user-id',
        organization: null as any,
        createdBy: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskRepository.findOne.mockResolvedValue(task);
      mockOrganizationRepository.find.mockResolvedValue([]);

      const result = await service.findOne('task-id', user);

      expect(result).toBeDefined();
      expect(result.id).toBe('task-id');
    });

    it('should throw NotFoundException when task does not exist', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'test@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_READ],
      };

      mockTaskRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id', user)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when user cannot access task', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'test@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.VIEWER,
        permissions: [Permission.TASK_READ],
      };

      const task: Task = {
        id: 'task-id',
        title: 'Test Task',
        description: 'Description',
        category: 'Work',
        status: TaskStatus.TODO,
        organizationId: 'other-org-id',
        createdById: 'other-user-id',
        organization: null as any,
        createdBy: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskRepository.findOne.mockResolvedValue(task);
      mockOrganizationRepository.find.mockResolvedValue([]);

      await expect(service.findOne('task-id', user)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('update', () => {
    it('should update task if user has permission', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'test@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_UPDATE],
      };

      const task: Task = {
        id: 'task-id',
        title: 'Old Title',
        description: 'Description',
        category: 'Work',
        status: TaskStatus.TODO,
        organizationId: 'org-id',
        createdById: 'user-id',
        organization: null as any,
        createdBy: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updateDto = {
        title: 'New Title',
        status: TaskStatus.IN_PROGRESS,
      };

      mockTaskRepository.findOne.mockResolvedValue(task);
      mockOrganizationRepository.find.mockResolvedValue([]);
      mockTaskRepository.save.mockResolvedValue({ ...task, ...updateDto });

      const result = await service.update('task-id', updateDto, user);

      expect(mockTaskRepository.save).toHaveBeenCalled();
      expect(result.title).toBe('New Title');
    });

    it('should throw ForbiddenException when user cannot update task', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'viewer@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.VIEWER,
        permissions: [Permission.TASK_READ],
      };

      const task: Task = {
        id: 'task-id',
        title: 'Test Task',
        description: 'Description',
        category: 'Work',
        status: TaskStatus.TODO,
        organizationId: 'org-id',
        createdById: 'other-user-id',
        organization: null as any,
        createdBy: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskRepository.findOne.mockResolvedValue(task);
      mockOrganizationRepository.find.mockResolvedValue([]);

      await expect(
        service.update('task-id', { title: 'New Title' }, user),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('should delete task if user has permission', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'test@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_DELETE],
      };

      const task: Task = {
        id: 'task-id',
        title: 'Test Task',
        description: 'Description',
        category: 'Work',
        status: TaskStatus.TODO,
        organizationId: 'org-id',
        createdById: 'user-id',
        organization: null as any,
        createdBy: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskRepository.findOne.mockResolvedValue(task);
      mockOrganizationRepository.find.mockResolvedValue([]);
      mockTaskRepository.remove.mockResolvedValue(task);

      await service.remove('task-id', user);

      expect(mockTaskRepository.remove).toHaveBeenCalledWith(task);
    });

    it('should throw ForbiddenException when user cannot delete task', async () => {
      const user: UserPayload = {
        id: 'user-id',
        email: 'viewer@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.VIEWER,
        permissions: [Permission.TASK_READ],
      };

      const task: Task = {
        id: 'task-id',
        title: 'Test Task',
        description: 'Description',
        category: 'Work',
        status: TaskStatus.TODO,
        organizationId: 'org-id',
        createdById: 'other-user-id',
        organization: null as any,
        createdBy: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskRepository.findOne.mockResolvedValue(task);
      mockOrganizationRepository.find.mockResolvedValue([]);

      await expect(service.remove('task-id', user)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
