import { Body, Controller, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { UserEnrollmentService } from './user-enrollment.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { UserEnrollmentDto } from './dto/user-enrollment.dto';

@Controller('user-enrollment')
export class UserEnrollmentController {
  constructor(private readonly userEnrollmentService: UserEnrollmentService) {}

  @Get('/')
  @UseGuards(JwtAuthGuard)
  async getAllId(@Req() request: Request) {
    return await this.userEnrollmentService.getUserEnrollmentIds(
      request['user'].id,
    );
  }

  @Get('/me')
  @UseGuards(JwtAuthGuard)
  async getUser(@Req() request: Request) {
    return await this.userEnrollmentService.getUserEnrollments(
      request['user'].id,
    );
  }

  @Post('/')
  @UseGuards(JwtAuthGuard)
  async enroll(@Body() data: UserEnrollmentDto, @Req() request: Request) {
    console.log(request['user'])
    return await this.userEnrollmentService.enrollUser(data,
      request['user'].id,
    );
  }
 
  @Get('/:id/completed-days')
  @UseGuards(JwtAuthGuard)
  async getCompletedDays(@Param('id') id: string, @Req() request: Request) {
    return await this.userEnrollmentService.getCompletedDays(id,
      request['user'].id,
    );
  }
}
