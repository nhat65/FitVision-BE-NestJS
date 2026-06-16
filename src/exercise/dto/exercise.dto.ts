import { IsEnum, IsOptional, IsString } from "class-validator";

enum DifficultyLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

export class ExerciseDto{
    @IsString()
    @IsOptional()
    id?: string

    @IsString()
    name: string

    @IsString()
    description?: string

    @IsString()
    muscleGroup?: string

    @IsEnum(DifficultyLevel)
    difficulty: DifficultyLevel;

    @IsString()
    instructions?: string;

    @IsString()
    videoDemoUrl?: string;
}