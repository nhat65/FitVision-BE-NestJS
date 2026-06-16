import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';
import { PlanExerciseDto } from 'src/plan-exercise/dto/plan-exercise.dto';

export enum FitnessLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

export class WorkoutPlanDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsOptional()
  goals?: string[];

  @IsNumber()
  durationWeeks: number;

  @IsString()
  @IsOptional()
  durationPerSession?: string;

  @IsNumber()
  @IsOptional()
  caloriesPerSession?: number;

  @IsEnum(FitnessLevel)
  difficulty: FitnessLevel;

  @IsIn([3, 4, 5, 6])
  sessionsPerWeek: 3 | 4 | 5 | 6;

  @IsNumber()
  totalDays?: number;

  @IsNumber()
  @IsOptional()
  aiMonitoringFee?: number;

  @IsNumber()
  @IsOptional()
  @IsPositive()
  price?: number;

  @IsBoolean()
  @IsOptional()
  isPremium?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlanExerciseDto)
  @IsNotEmpty({
    message: 'There must be at least one exercise in workout plan',
  })
  planExercises: PlanExerciseDto[];
}
