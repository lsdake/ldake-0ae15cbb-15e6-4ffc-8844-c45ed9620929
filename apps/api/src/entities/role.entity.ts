import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Permission } from './permission.entity';

@Entity()
export class RoleEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  name!: string; // 'Owner', 'Admin', 'Viewer'

  @ManyToMany(() => Permission, { eager: true })
  @JoinTable()
  permissions!: Permission[];
}
