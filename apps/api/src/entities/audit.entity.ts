import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity()
export class Audit {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  action!: string;

  @Column('json', { nullable: true })
  details?: any;

  @ManyToOne(() => User)
  user!: User;

  @Column({ type: 'datetime', default: () => "CURRENT_TIMESTAMP" })
  timestamp!: Date;
}
