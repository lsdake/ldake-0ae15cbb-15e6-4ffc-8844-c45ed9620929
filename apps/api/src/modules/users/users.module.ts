import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../entities/user.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { RoleEntity } from '../../entities/role.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, RoleEntity])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // export for use in AuthModule or TasksModule
})
export class UsersModule {}
