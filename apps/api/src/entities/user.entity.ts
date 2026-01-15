import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Organization } from './organization.entity';
import { RoleEntity } from './role.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  username!: string;

  @Column()
  password!: string;

  @ManyToMany(() => RoleEntity, {eager: true})
  @JoinTable()
  roles!: RoleEntity[];

  @ManyToOne(() => Organization)
  organization!: Organization;
}
