import { Controller, Get, Req, UseGuards, Query } from '@nestjs/common';
import { AuditService } from './audit.service';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Roles('Owner')
  async getAudit(@Req() req: Request, @Query('organizationId') organizationId?: string) {
    // filter by organization
    if (organizationId) {
      return this.auditService.getByOrganization(organizationId);
    }
    // if user has no organization then gets all logs
    return this.auditService.getAll();
  }
}
