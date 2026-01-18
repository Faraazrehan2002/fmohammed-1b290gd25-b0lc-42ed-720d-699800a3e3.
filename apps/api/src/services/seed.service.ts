import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../entities/role.entity';
import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
import { RoleType, Permission } from '@taskmgmt/data';
import { AuthService } from './auth.service';

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private authService: AuthService,
  ) {}

  async seed(): Promise<void> {
    const roles = await this.seedRoles();
    console.log('Roles seeded');
    const organizations = await this.seedOrganizations();
    console.log('Organizations seeded');
    await this.seedUsers(roles, organizations);
    console.log('Users seeded');
  }

  private async seedRoles(): Promise<Role[]> {
    const roles = [
      {
        name: RoleType.OWNER,
        permissions: [
          Permission.TASK_CREATE,
          Permission.TASK_READ,
          Permission.TASK_UPDATE,
          Permission.TASK_DELETE,
          Permission.AUDIT_READ,
        ],
      },
      {
        name: RoleType.ADMIN,
        permissions: [
          Permission.TASK_CREATE,
          Permission.TASK_READ,
          Permission.TASK_UPDATE,
          Permission.TASK_DELETE,
        ],
      },
      {
        name: RoleType.VIEWER,
        permissions: [Permission.TASK_READ],
      },
    ];

    const savedRoles: Role[] = [];
    for (const roleData of roles) {
      let role = await this.roleRepository.findOne({
        where: { name: roleData.name },
      });
      if (!role) {
        role = this.roleRepository.create(roleData);
        role = await this.roleRepository.save(role);
      }
      savedRoles.push(role);
    }
    return savedRoles;
  }

  private async seedOrganizations(): Promise<Organization[]> {
    const orgs = [
      { name: 'Parent Organization', parentId: null },
      { name: 'Child Organization 1', parentId: null },
      { name: 'Child Organization 2', parentId: null },
    ];

    const savedOrgs: Organization[] = [];
    for (const orgData of orgs) {
      let org = await this.organizationRepository.findOne({
        where: { name: orgData.name },
      });
      if (!org) {
        org = this.organizationRepository.create(orgData);
        org = await this.organizationRepository.save(org);
      }
      savedOrgs.push(org);
    }

    if (savedOrgs.length >= 3) {
      savedOrgs[1].parentId = savedOrgs[0].id;
      savedOrgs[2].parentId = savedOrgs[0].id;
      await this.organizationRepository.save([savedOrgs[1], savedOrgs[2]]);
    }
    return savedOrgs;
  }

  private async seedUsers(
    roles: Role[],
    organizations: Organization[],
  ): Promise<void> {
    const ownerRole = roles.find((r) => r.name === RoleType.OWNER);
    const adminRole = roles.find((r) => r.name === RoleType.ADMIN);
    const viewerRole = roles.find((r) => r.name === RoleType.VIEWER);

    const users = [
      {
        email: 'owner@example.com',
        password: 'password123',
        roleId: ownerRole?.id || '',
        organizationId: organizations[0]?.id || '',
      },
      {
        email: 'admin@example.com',
        password: 'password123',
        roleId: adminRole?.id || '',
        organizationId: organizations[0]?.id || '',
      },
      {
        email: 'viewer@example.com',
        password: 'password123',
        roleId: viewerRole?.id || '',
        organizationId: organizations[0]?.id || '',
      },
    ];

    for (const userData of users) {
      const existingUser = await this.userRepository.findOne({
        where: { email: userData.email },
      });
      if (!existingUser) {
        const hashedPassword = await this.authService.hashPassword(
          userData.password,
        );
        const user = this.userRepository.create({
          ...userData,
          password: hashedPassword,
        });
        await this.userRepository.save(user);
      }
    }
  }
}
