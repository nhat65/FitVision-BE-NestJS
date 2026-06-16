import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { PlanExercise } from './plan-exercise.entity';
import { UserProgress } from './user-progress.entity';
import { UserEnrollment } from './user-enrollment.entity';

export enum FitnessLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

export type SessionsPerWeek = 3 | 4 | 5 | 6;

@Entity('Workout_Plans')
export class WorkoutPlan {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description?: string;

  @Column('text', { array: true, nullable: true })
  goals?: string[];

  @Column({ nullable: true })
  totalDays?: number;

  @Column({ name: 'duration_weeks' })
  durationWeeks: number;

  @Column({ name: 'duration_per_session', nullable: true })
  durationPerSession?: string;

  @Column({ name: 'calories_per_session', nullable: true })
  caloriesPerSession?: number;

  @Column({ name: 'is_premium', nullable: true })
  isPremium?: boolean;

  @Column({ name: 'price', type: 'decimal', scale: 2, nullable: true })
  price?: number;

  @Column({
    name: 'ai_monitoring_fee',
    type: 'decimal',
    scale: 2,
    nullable: true,
  })
  aiMonitoringFee?: number;

  @Column({
    type: 'enum',
    enum: FitnessLevel,
  })
  difficulty: FitnessLevel;

  @Column({
    type: 'int',
    nullable: true,
  })
  sessionsPerWeek: SessionsPerWeek;

  @Column({ name: 'creator_id' })
  creatorId: string;

  @ManyToOne(() => User, (user) => user.createdPlans)
  @JoinColumn({ name: 'creator_id' })
  creator: User;

  @OneToMany(() => PlanExercise, (pe) => pe.plan)
  planExercises: PlanExercise[];

  @OneToMany(() => UserProgress, (progress) => progress.plan)
  userProgresses: UserProgress[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @OneToMany(() => UserEnrollment, (enrollment) => enrollment.plan)
  userEnrollments: UserEnrollment[];
}
