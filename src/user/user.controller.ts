import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UploadImageInterceptor } from 'src/common/interceptors/upload-file.interceptor';
import { UploadFolder } from 'src/constants/upload.constants';
import { UserDto } from './dto/user.dto';
import { FileSizeValidationPipe } from 'src/common/pipes/file-validation.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { Roles } from '@/common/decorators/role.decorator';
import { AccountRole } from '@/constants/enum';
import { RolesGuard } from '@/common/guards/role.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('/')
  async getAll() {
    return await this.userService.getAll();
  }

  @Get('/profile')
  async getProfile(@Req() request: Request) {
    return await this.userService.getDetail(request['user'].id);
  }

  @Get('/:id/profile')
  @Roles(AccountRole.ADMIN)
  @UseGuards(RolesGuard)
  async getStaffProfile(@Param('id') id: string) {
    return await this.userService.getDetail(id);
  }

  @Post('/')
  @UseInterceptors(UploadImageInterceptor('image', UploadFolder.USER))
  async create(
    @Body() data: UserDto,
    @UploadedFile(FileSizeValidationPipe) file: Express.Multer.File,
    @Req() request: Request,
  ) {
    return await this.userService.createProfile(data, request['user'].id, file);
  }

  @Put('/')
  @UseInterceptors(UploadImageInterceptor('image', UploadFolder.USER))
  async update(
    @Body() userDto: UserDto,
    @UploadedFile(FileSizeValidationPipe) file: Express.Multer.File,
    @Req() request: Request,
  ) {
    return await this.userService.updateProfile(
      userDto,
      request['user'].id,
      file,
    );
  }
}
