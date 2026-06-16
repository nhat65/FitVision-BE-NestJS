import {
  Entity,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  PrimaryGeneratedColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { WorkoutPlan } from './workout-plan.entity';
import { UserProgress } from './user-progress.entity';
import { Account } from './account.entity';

export enum AccountRole {
  ADMIN = 'admin',
  USER = 'user',
}

export enum FitnessLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

export enum FitnessGoal {
  WEIGHT_LOST = 'weight-loss',
  MUSCLE_GAIN = 'muscle-gain',
  ENDURANCE = 'endurance',
  FLEXIBILITY = 'flexibility',
}

@Entity('Users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'full_name' })
  fullName?: string;

  @Column()
  weight?: number;

  @Column()
  height?: number;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl: string;

  @Column({ name: 'date_of_birth', type: 'date' })
  dateOfBirth: Date;

  @Column({
    name: 'fitness_level',
    type: 'enum',
    enum: FitnessLevel,
    nullable: true,
  })
  fitnessLevel: FitnessLevel;

  @Column({
    name: 'fitness_goal',
    type: 'enum',
    enum: FitnessGoal,
    nullable: true,
  })
  fitnessGoal: FitnessGoal;

  @Column({ type: 'uuid', name: 'account_id' })
  accountId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', type: 'varchar', nullable: true })
  updatedBy: string | null;

  @OneToMany(() => WorkoutPlan, (plan) => plan.creator)
  createdPlans: WorkoutPlan[];

  @OneToOne(() => Account)
  @JoinColumn({ name: 'account_id', referencedColumnName: 'id' })
  account: Account;
}
