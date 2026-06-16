import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, IsDate, IsNumber, Max, Min } from 'class-validator';
import { EnrollmentStatus } from '../../entities/user-enrollment.entity';

export class UserEnrollmentDto {
  @IsUUID()
  @IsOptional()
  id?: string;

  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsUUID()
  @IsNotEmpty()
  planId: string;

  @IsEnum(EnrollmentStatus)
  @IsOptional()
  status: EnrollmentStatus;

  @IsDate()
  @IsOptional()
  enrolledAt: Date;

  @IsDate()
  @IsOptional()
  completedAt: Date | null;

  @IsString()
  @IsOptional()
  notes: string;

  @IsDate()
  @IsOptional()
  createdAt: Date;

  @IsDate()
  @IsOptional()
  updatedAt: Date;

  @IsString()
  @IsOptional()
  createdBy: string;

  @IsString()
  @IsOptional()
  updatedBy: string;
}