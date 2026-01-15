import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from '../../entities/task.entity';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { User } from '../../entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { AuditService } from '../audit/audit.service';
import { Audit } from '../../entities/audit.entity';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [TypeOrmModule.forFeature([Task, User]), AuditModule],
  providers: [TasksService, JwtService],
  controllers: [TasksController],
  exports: [TasksService],
})
export class TasksModule {}
