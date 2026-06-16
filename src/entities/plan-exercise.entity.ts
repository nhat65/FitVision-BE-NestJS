import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { WorkoutPlan } from './workout-plan.entity';
import { Exercise } from './exercise.entity';

export enum DayOfWeek {
  MONDAY = 'Monday',
  TUESDAY = 'Tuesday',
  WEDNESDAY = 'Wednesday',
  THURSDAY = 'Thursday',
  FRIDAY = 'Friday',
  SATURDAY = 'Saturday',
  SUNDAY = 'Sunday',
}

@Entity('Plan_Exercises')
export class PlanExercise {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'plan_id' })
  planId?: string;

  @Column({ name: 'exercise_id' })
  exerciseId: string;

  @Column({
    type: 'enum',
    enum: DayOfWeek,
  })
  dayOfWeek: DayOfWeek;

  @Column()
  order: number;

  @Column({ nullable: true })
  sets: number;

  @Column({ nullable: true })
  reps: number;

  @Column({ name: 'rest_time', nullable: true })
  restTime: number;

  @ManyToOne(() => WorkoutPlan, (plan) => plan.planExercises)
  @JoinColumn({ name: 'plan_id' })
  plan?: WorkoutPlan;

  @ManyToOne(() => Exercise)
  @JoinColumn({ name: 'exercise_id' })
  exercise?: Exercise;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @Column({ name: 'created_by', nullable: true })
  createdBy?: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy?: string;
}
