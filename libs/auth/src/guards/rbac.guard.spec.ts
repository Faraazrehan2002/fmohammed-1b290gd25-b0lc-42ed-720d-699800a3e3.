import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RbacGuard } from './rbac.guard';
import { Permission, RoleType } from '@taskmgmt/data';
import { PERMISSIONS_KEY, ROLES_KEY } from '../decorators';

describe('RbacGuard', () => {
  let guard: RbacGuard;
  let reflector: Reflector;

  const mockReflector = {
    getAllAndOverride: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RbacGuard,
        {
          provide: Reflector,
          useValue: mockReflector,
        },
      ],
    }).compile();

    guard = module.get<RbacGuard>(RbacGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const createMockExecutionContext = (user: any): ExecutionContext => {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          user,
        }),
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as ExecutionContext;
  };

  describe('canActivate', () => {
    it('should return true when no permissions or roles are required', () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_CREATE],
      };

      const context = createMockExecutionContext(user);
      mockReflector.getAllAndOverride.mockReturnValue(undefined);

      const result = guard.canActivate(context);

      expect(result).toBe(true);
    });

    it('should return true when user has required permission', () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_CREATE, Permission.TASK_READ],
      };

      const context = createMockExecutionContext(user);
      mockReflector.getAllAndOverride
        .mockReturnValueOnce([Permission.TASK_CREATE])
        .mockReturnValueOnce(undefined);

      const result = guard.canActivate(context);

      expect(result).toBe(true);
    });

    it('should throw ForbiddenException when user lacks required permission', () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        roleName: RoleType.VIEWER,
        permissions: [Permission.TASK_READ],
      };

      const context = createMockExecutionContext(user);
      mockReflector.getAllAndOverride
        .mockReturnValueOnce([Permission.TASK_CREATE])
        .mockReturnValueOnce(undefined);

      expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    });

    it('should return true when user has required role', () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_CREATE],
      };

      const context = createMockExecutionContext(user);
      mockReflector.getAllAndOverride
        .mockReturnValueOnce(undefined)
        .mockReturnValueOnce([RoleType.OWNER]);

      const result = guard.canActivate(context);

      expect(result).toBe(true);
    });

    it('should throw ForbiddenException when user lacks required role', () => {
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        roleName: RoleType.VIEWER,
        permissions: [Permission.TASK_READ],
      };

      const context = createMockExecutionContext(user);
      mockReflector.getAllAndOverride
        .mockReturnValueOnce(undefined)
        .mockReturnValueOnce([RoleType.OWNER]);

      expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    });

    it('should throw ForbiddenException when user is not authenticated', () => {
      const context = createMockExecutionContext(null);
      mockReflector.getAllAndOverride
        .mockReturnValueOnce([Permission.TASK_CREATE])
        .mockReturnValueOnce(undefined);

      expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    });
  });
});
