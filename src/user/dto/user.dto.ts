import { Transform } from 'class-transformer';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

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

export class UserDto {
  @IsUUID()
  @IsOptional()
  id?: string;

  @IsString()
  fullName: string; 

  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  weight: number;

  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  height: number;

  @IsString()
  @IsOptional()
  avatarUrl?: string;

  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : undefined), {
    toClassOnly: true,
  })
  dateOfBirth: Date

  @IsEnum(FitnessGoal)
  @IsOptional()
  fitnessGoal?: FitnessGoal

  @IsEnum(FitnessLevel)
  @IsOptional()
  fitnessLevel?: FitnessLevel
}
