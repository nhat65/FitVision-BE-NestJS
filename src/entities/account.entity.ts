import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RefreshToken } from './refresh-token.entity';
import { User } from './user.entity';
import { UserEnrollment } from './user-enrollment.entity';
import { UserProgress } from './user-progress.entity';
import { AiMonitoringSubscription } from './ai-monitoring-subscription.entity';

export enum AccountRole {
  ADMIN = 'admin',
  USER = 'user',
}

@Entity('account')
export class Account {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'email', type: 'varchar', length: 100 })
  email: string;

  @Column({ name: 'password', type: 'varchar', length: 100 })
  password: string;

  @Column({ name: 'role', type: 'enum', enum: AccountRole })
  role: AccountRole;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToOne(() => User, (user) => user.account)
  user: User;

  @OneToMany(() => RefreshToken, (refreshToken) => refreshToken.account)
  refreshTokens: RefreshToken[];

  @OneToMany(() => UserEnrollment, (enrollment) => enrollment.account)
  enrollments: UserEnrollment[];

  @OneToMany(() => UserProgress, (progress) => progress.account)
  progresses: UserProgress[];

  @OneToMany(() => AiMonitoringSubscription, (sub) => sub.account)
  aiMonitoringSubscriptions: AiMonitoringSubscription[];
}
