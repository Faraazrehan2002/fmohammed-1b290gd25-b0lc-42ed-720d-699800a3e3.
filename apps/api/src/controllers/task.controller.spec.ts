import { Test, TestingModule } from '@nestjs/testing';
import { TaskController } from './task.controller';
import { TaskService } from '../services/task.service';
import { AuditService } from '../services/audit.service';
import { JwtAuthGuard } from '@taskmgmt/auth';
import { RbacGuard } from '@taskmgmt/auth';
import { Permission, TaskStatus } from '@taskmgmt/data';
import { UserPayload, RoleType } from '@taskmgmt/data';

describe('TaskController', () => {
  let controller: TaskController;
  let taskService: TaskService;
  let auditService: AuditService;

  const mockTaskService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const mockAuditService = {
    log: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TaskController],
      providers: [
        {
          provide: TaskService,
          useValue: mockTaskService,
        },
        {
          provide: AuditService,
          useValue: mockAuditService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RbacGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<TaskController>(TaskController);
    taskService = module.get<TaskService>(TaskService);
    auditService = module.get<AuditService>(AuditService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockUser: UserPayload = {
    id: 'user-id',
    email: 'test@example.com',
    roleId: 'role-id',
    organizationId: 'org-id',
    roleName: RoleType.OWNER,
    permissions: [
      Permission.TASK_CREATE,
      Permission.TASK_READ,
      Permission.TASK_UPDATE,
      Permission.TASK_DELETE,
    ],
  };

  describe('create', () => {
    it('should create a task and log audit', async () => {
      const createTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
        category: 'Work',
        status: TaskStatus.TODO,
      };

      const createdTask = {
        id: 'task-id',
        ...createTaskDto,
        organizationId: 'org-id',
        createdById: 'user-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskService.create.mockResolvedValue(createdTask);
      mockAuditService.log.mockResolvedValue(undefined);

      const req = { user: mockUser };
      const result = await controller.create(createTaskDto, req, '127.0.0.1');

      expect(mockTaskService.create).toHaveBeenCalledWith(createTaskDto, mockUser);
      expect(mockAuditService.log).toHaveBeenCalledWith(
        'user-id',
        'CREATE',
        'Task',
        'task-id',
        JSON.stringify(createTaskDto),
        '127.0.0.1',
      );
      expect(result).toEqual(createdTask);
    });
  });

  describe('findAll', () => {
    it('should return all accessible tasks', async () => {
      const tasks = [
        {
          id: 'task-1',
          title: 'Task 1',
          status: TaskStatus.TODO,
          category: 'Work',
          organizationId: 'org-id',
          createdById: 'user-id',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockTaskService.findAll.mockResolvedValue(tasks);

      const req = { user: mockUser };
      const result = await controller.findAll(req);

      expect(mockTaskService.findAll).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(tasks);
    });
  });

  describe('findOne', () => {
    it('should return a specific task', async () => {
      const task = {
        id: 'task-id',
        title: 'Test Task',
        status: TaskStatus.TODO,
        category: 'Work',
        organizationId: 'org-id',
        createdById: 'user-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskService.findOne.mockResolvedValue(task);

      const req = { user: mockUser };
      const result = await controller.findOne('task-id', req);

      expect(mockTaskService.findOne).toHaveBeenCalledWith('task-id', mockUser);
      expect(result).toEqual(task);
    });
  });

  describe('update', () => {
    it('should update a task and log audit', async () => {
      const updateTaskDto = {
        title: 'Updated Task',
        status: TaskStatus.IN_PROGRESS,
      };

      const updatedTask = {
        id: 'task-id',
        title: 'Updated Task',
        status: TaskStatus.IN_PROGRESS,
        category: 'Work',
        organizationId: 'org-id',
        createdById: 'user-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskService.update.mockResolvedValue(updatedTask);
      mockAuditService.log.mockResolvedValue(undefined);

      const req = { user: mockUser };
      const result = await controller.update('task-id', updateTaskDto, req, '127.0.0.1');

      expect(mockTaskService.update).toHaveBeenCalledWith(
        'task-id',
        updateTaskDto,
        mockUser,
      );
      expect(mockAuditService.log).toHaveBeenCalledWith(
        'user-id',
        'UPDATE',
        'Task',
        'task-id',
        JSON.stringify(updateTaskDto),
        '127.0.0.1',
      );
      expect(result).toEqual(updatedTask);
    });
  });

  describe('remove', () => {
    it('should delete a task and log audit', async () => {
      mockTaskService.remove.mockResolvedValue(undefined);
      mockAuditService.log.mockResolvedValue(undefined);

      const req = { user: mockUser };
      const result = await controller.remove('task-id', req, '127.0.0.1');

      expect(mockTaskService.remove).toHaveBeenCalledWith('task-id', mockUser);
      expect(mockAuditService.log).toHaveBeenCalledWith(
        'user-id',
        'DELETE',
        'Task',
        'task-id',
        null,
        '127.0.0.1',
      );
      expect(result).toEqual({ message: 'Task deleted successfully' });
    });
  });
});
