import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AuditService } from '../services/audit.service';
import { JwtAuthGuard, RbacGuard } from '@taskmgmt/auth';
import { RequirePermissions } from '@taskmgmt/auth';
import { Permission } from '@taskmgmt/data';

@Controller('audit-log')
@UseGuards(JwtAuthGuard, RbacGuard)
@RequirePermissions(Permission.AUDIT_READ)
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  async findAll(@Request() req: any) {
    return this.auditService.findAll();
  }
}
