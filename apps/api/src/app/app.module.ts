import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { Role } from '../entities/role.entity';
import { Task } from '../entities/task.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { AuthController } from '../controllers/auth.controller';
import { TaskController } from '../controllers/task.controller';
import { AuditController } from '../controllers/audit.controller';
import { AuthService } from '../services/auth.service';
import { TaskService } from '../services/task.service';
import { AuditService } from '../services/audit.service';
import { SeedService } from '../services/seed.service';
import { JwtAuthGuard } from '@taskmgmt/auth';
import { RbacGuard } from '@taskmgmt/auth';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'taskmgmt.db',
      entities: [User, Organization, Role, Task, AuditLog],
      synchronize: true,
      logging: false,
    }),
    TypeOrmModule.forFeature([User, Organization, Role, Task, AuditLog]),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [AuthController, TaskController, AuditController],
  providers: [
    AuthService,
    TaskService,
    AuditService,
    SeedService,
    JwtAuthGuard,
    RbacGuard,
  ],
})
export class AppModule {
  constructor(private seedService: SeedService) {
    this.seedService.seed().catch((err) => {
      console.error('Error seeding database:', err);
    });
  }
}
