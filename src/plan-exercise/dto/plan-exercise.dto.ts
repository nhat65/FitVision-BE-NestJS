import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { IsNull } from "typeorm";

export enum DayOfWeek {
  MONDAY = 'Monday',
  TUESDAY = 'Tuesday',
  WEDNESDAY = 'Wednesday',
  THURSDAY = 'Thursday',
  FRIDAY = 'Friday',
  SATURDAY = 'Saturday',
  SUNDAY = 'Sunday',
}

export class PlanExerciseDto {
    @IsString()
    @IsOptional()
    id?: string

    @IsString()
    @IsOptional()
    planId?: string

    @IsString()
    exerciseId: string

    @IsEnum(DayOfWeek)
    dayOfWeek: DayOfWeek

    @IsNumber()
    order: number

    @IsNumber()
    sets: number

    @IsNumber()
    reps: number

    @IsNumber()
    @IsOptional()
    restTime: number
}