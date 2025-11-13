import { Injectable } from '@nestjs/common';
import { AuditLog } from './audit-log.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { Organization } from '../organizations/organization.entity';

@Injectable()
export class AuditService {
  constructor(@InjectRepository(AuditLog) private repo: Repository<AuditLog>) {}

  async log(entry: {
    actorId: string;
    organizationId?: string;
    entityType: string;
    entityId: string;
    action: string;
    metadata?: unknown;
  }) {    
    const logInsertData = {
      entityType: entry.entityType,
      entityId: entry.entityId,
      action: entry.action,

      metadata: (entry.metadata || null) as any,
      
      actorId: entry.actorId,
      
      organizationId: entry.organizationId || null,
    };
    
    await this.repo.insert(logInsertData); 
  }
}