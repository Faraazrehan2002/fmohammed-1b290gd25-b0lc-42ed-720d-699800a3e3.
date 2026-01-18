import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { User } from '../entities/user.entity';
import { Role } from '../entities/role.entity';
import { Permission, RoleType } from '@taskmgmt/data';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: Repository<User>;
  let roleRepository: Repository<Role>;
  let jwtService: JwtService;

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  const mockRoleRepository = {
    findOne: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(Role),
          useValue: mockRoleRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    roleRepository = module.get<Repository<Role>>(getRepositoryToken(Role));
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    it('should return user payload when credentials are valid', async () => {
      const mockRole: Role = {
        id: 'role-id',
        name: RoleType.OWNER,
        permissions: [Permission.TASK_CREATE, Permission.TASK_READ],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockUser: User = {
        id: 'user-id',
        email: 'test@example.com',
        password: 'hashed-password',
        organizationId: 'org-id',
        roleId: 'role-id',
        role: mockRole,
        organization: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await service.validateUser('test@example.com', 'password123');

      expect(result).toEqual({
        id: 'user-id',
        email: 'test@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_CREATE, Permission.TASK_READ],
      });
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed-password');
    });

    it('should return null when user does not exist', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      const result = await service.validateUser('test@example.com', 'password123');

      expect(result).toBeNull();
    });

    it('should return null when password is invalid', async () => {
      const mockUser: User = {
        id: 'user-id',
        email: 'test@example.com',
        password: 'hashed-password',
        organizationId: 'org-id',
        roleId: 'role-id',
        role: null as any,
        organization: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      const result = await service.validateUser('test@example.com', 'wrong-password');

      expect(result).toBeNull();
      expect(bcrypt.compare).toHaveBeenCalledWith('wrong-password', 'hashed-password');
    });
  });

  describe('login', () => {
    it('should return access token and user info on successful login', async () => {
      const mockRole: Role = {
        id: 'role-id',
        name: RoleType.OWNER,
        permissions: [Permission.TASK_CREATE],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockUser: User = {
        id: 'user-id',
        email: 'test@example.com',
        password: 'hashed-password',
        organizationId: 'org-id',
        roleId: 'role-id',
        role: mockRole,
        organization: null as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
      mockJwtService.sign.mockReturnValue('jwt-token');

      const result = await service.login({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result).toEqual({
        accessToken: 'jwt-token',
        user: {
          id: 'user-id',
          email: 'test@example.com',
          role: RoleType.OWNER,
          organizationId: 'org-id',
        },
      });
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: 'user-id',
        email: 'test@example.com',
        roleId: 'role-id',
        organizationId: 'org-id',
        roleName: RoleType.OWNER,
        permissions: [Permission.TASK_CREATE],
      });
    });

    it('should throw UnauthorizedException when credentials are invalid', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.login({
          email: 'test@example.com',
          password: 'wrong-password',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('hashPassword', () => {
    it('should hash password using bcrypt', async () => {
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashed-password' as never);

      const result = await service.hashPassword('password123');

      expect(result).toBe('hashed-password');
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
    });
  });
});
