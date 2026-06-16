import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Req,
} from '@nestjs/common';
import { ExerciseService } from './exercise.service';
import { Exercise } from '../entities/exercise.entity';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { UploadImageInterceptor } from 'src/common/interceptors/upload-file.interceptor';
import { UploadFolder } from 'src/constants/upload.constants';
import { FileSizeValidationPipe } from 'src/common/pipes/file-validation.pipe';
import { UploadVideoInterceptor } from 'src/common/interceptors/upload-video.interceptor';

@Controller('exercises')
@UseGuards(JwtAuthGuard)
export class ExerciseController {
  constructor(private readonly exerciseService: ExerciseService) {}

  @Post('/')
  @UseInterceptors(UploadVideoInterceptor('video', UploadFolder.VIDEOS))
  async create(
    @Body() data: Exercise,
    @UploadedFile(FileSizeValidationPipe) file: Express.Multer.File,
    @Req() request: Request,
  ) {
    return this.exerciseService.create(data, request['user'].id, file);
  }

  @Put('/')
  @UseInterceptors(UploadVideoInterceptor('video', UploadFolder.VIDEOS))
  async update(
    @Body() data: Exercise,
    @UploadedFile(FileSizeValidationPipe) file: Express.Multer.File,
    @Req() request: Request,
  ) {
    return this.exerciseService.update(data, request['user'].id, file);
  }

  @Get('/')
  async getAll() {
    return await this.exerciseService.getAll();
  }

  @Get('/:id/profile')
  async getDetail(@Param('id') id: string) {
    return await this.exerciseService.getDetail(id);
  }

  @Delete('/:id')
  async delete(@Param('id') id: string) {
    return await this.exerciseService.delete(id);
  }
}
