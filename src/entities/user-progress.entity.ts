import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { WorkoutPlan } from './workout-plan.entity';
import { Account } from './account.entity';
import { UserProgressDay } from './user-progress-days.entity';

@Entity('User_Progress')
export class UserProgress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'account_id' })
  accountId: string;

  @Column({ name: 'plan_id' })
  planId: string;

  @Column({ name: 'start_date' })
  startDate: string;

  @Column({ name: 'current_week' })
  currentWeek: number;

  @Column()
  completed: boolean;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @ManyToOne(() => Account, (account) => account.progresses)
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @ManyToOne(() => WorkoutPlan, (plan) => plan.userProgresses)
  @JoinColumn({ name: 'plan_id' })
  plan: WorkoutPlan;

  @OneToMany(() => UserProgressDay, (progressDay) => progressDay.userProgress)
  completedDays: UserProgressDay[];
}
