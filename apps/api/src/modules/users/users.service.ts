import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { RoleEntity } from '../../entities/role.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
    @InjectRepository(RoleEntity)
    private rolesRepo: Repository<RoleEntity>,
  ) {}

  findAll() {
    return this.usersRepo.find({ relations: ['roles', 'organization'] });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepo.findOne({
      where: { username },          // important: exact match
      relations: ['roles', 'organization'], // load relations
    });
  }



  create(user: Partial<User>) {
    const newUser = this.usersRepo.create(user);
    return this.usersRepo.save(newUser);
  }
}
