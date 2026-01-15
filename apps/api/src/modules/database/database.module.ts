import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from '../../entities/user.entity';
import { Organization } from '../../entities/organization.entity';
import { RoleEntity } from '../../entities/role.entity';
import { Permission } from '../../entities/permission.entity';
import { Task } from '../../entities/task.entity';
import { Audit } from '../../entities/audit.entity';
import { join } from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbPath = config.get<string>('DB_PATH') || './db.sqlite';
        console.log('TypeORM DB path:', dbPath);

        return {
          type: 'sqlite',
          database: dbPath,
          entities: [User, Organization, RoleEntity, Permission, Task, Audit],
          synchronize: true,
        };
      },
    
    }),
    TypeOrmModule.forFeature([User, Organization, RoleEntity, Permission, Task, Audit]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
