import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async log(
    userId: string,
    action: string,
    resourceType: string,
    resourceId: string | undefined,
    details: string | undefined,
    ipAddress: string,
  ): Promise<void> {
    const log = this.auditLogRepository.create({
      userId,
      action,
      resourceType,
      resourceId,
      details,
      ipAddress,
    });

    await this.auditLogRepository.save(log);
    console.log(`[AUDIT] ${action} on ${resourceType} by user ${userId}`);
  }

  async findAll(userId?: string): Promise<AuditLog[]> {
    const where = userId ? { userId } : {};
    return this.auditLogRepository.find({
      where,
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }
}
