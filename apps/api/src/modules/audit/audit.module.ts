import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { Audit} from '../../entities/audit.entity';
import { User } from '../../entities/user.entity';
import { Organization } from '../../entities/organization.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Module({
  imports: [TypeOrmModule.forFeature([User, Audit, Organization])],
  controllers: [AuditController],
  providers: [JwtAuthGuard, AuditService],
  exports: [AuditService],
})
export class AuditModule {}
