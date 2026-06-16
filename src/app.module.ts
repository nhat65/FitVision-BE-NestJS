import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { databaseConfig } from 'src/configs/database.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { JwtModule } from '@nestjs/jwt';
import { ExerciseModule } from './exercise/exercise.module';
import { PlanExerciseModule } from './plan-exercise/plan-exercise.module';
import { WorkoutPlanModule } from './workout-plan/workout-plan.module';
import { UserEnrollmentModule } from './user-enrollment/user-enrollment.module';
import { UserProgressModule } from './user-progress/user-progress.module';
import { PaypalsModule } from './paypals/paypals.module';
import { MailsModule } from './mails/mails.module';

@Module({
  imports: [ 
    TypeOrmModule.forRoot(databaseConfig),
    UserModule, 
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    JwtModule.register({}),
    ExerciseModule,
    PlanExerciseModule, 
    WorkoutPlanModule,
    UserEnrollmentModule,
    UserProgressModule,
    PaypalsModule,
    MailsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
