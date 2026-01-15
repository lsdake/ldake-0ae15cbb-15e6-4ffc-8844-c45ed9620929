import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Permission {
  @PrimaryGeneratedColumn('uuid')
    id!: string;

  @Column({ unique: true })
    name!: string; // e.g., 'task:create', 'task:view', 'audit:read'
}
