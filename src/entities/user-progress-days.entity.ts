import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserProgress } from './user-progress.entity';

@Entity('User_Progress_Days')
export class UserProgressDay {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_progress_id' })
  userProgressId: string;

  @Column({ name: 'day_number' })
  dayNumber: number;

  @Column({ name: 'week_number' })
  weekNumber: number;

  @Column({
    name: 'total_calories',
    type: 'int',
    nullable: true,
    default: 0,
  })
  totalCalories: number;

  @Column({
    name: 'total_time',
    type: 'int',
    nullable: true,
    default: 0,
    comment: 'Total workout time in minutes',
  })
  totalTime: number;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date | null;

  @Column({ default: false })
  completed: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @ManyToOne(() => UserProgress, (userProgress) => userProgress.completedDays)
  @JoinColumn({ name: 'user_progress_id' })
  userProgress: UserProgress;
}
