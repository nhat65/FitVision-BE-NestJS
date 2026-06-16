import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { DataSource, Repository } from 'typeorm';
import { UserDto } from './dto/user.dto';
import { UploadFolder } from 'src/constants/upload.constants';
import { Account } from 'src/entities/account.entity';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    private readonly dataSource: DataSource,
  ) {}

  async getAll() {
    try {
      const users = await this.userRepository.find({
        relations: { account: true },
        select: {
          id: true,
          fullName: true,
          account: {
            email: true,
          },
        },
      });

      return {
        status: true,
        message: users.length ? 'Get all user successfully!' : 'No users found',
        data: users,
      };
    } catch (error) {
      this.logger.error(`Get all user error: ${error.message}`, error.stack);
      throw new BadRequestException('Cannot get all user');
    }
  }

  async getDetail(id: string) {
    try {
      const user = await this.userRepository.findOne({
        relations: { account: true },
        where: { accountId: id },
      });
      if (!user) {
        throw new NotFoundException('User not found');
      }

      return {
        status: true,
        message: 'Get user detail successfully',
        data: user,
      };
    } catch (error) {
      this.logger.error(`Get user detail error: ${error.message}`, error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot get user detail');
    }
  }

  async createProfile(
    userDto: UserDto,
    accountId: string,
    file: Express.Multer.File,
  ) {
    try {
      const existingAccount = await this.accountRepository.exists({
        where: { id: accountId },
      });
      if (!existingAccount) {
        throw new NotFoundException('Account not found');
      }

      userDto.avatarUrl = file
        ? `/public/uploads/${UploadFolder.USER}/${file.filename}`
        : '';

      const profilePayload = {
        ...userDto,
        accountId,
      };
      const newProfile = await this.userRepository.save(profilePayload);
      return {
        status: true,
        message: 'Create profile successfully',
        data: newProfile,
      };
    } catch (error) {
      this.logger.error(`Create profile error:${error.message}`, error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot create profile');
    }
  }

  async updateProfile(
    userDto: UserDto,
    updatedBy: string,
    file: Express.Multer.File,
  ) {
    try {
      if (updatedBy !== userDto.id) {
        const existingAdmin = await this.userRepository.exists({
          where: { accountId: updatedBy },
        });
        if (!existingAdmin) {
          throw new NotFoundException('Admin not found');
        }
      }

      const existingUser = await this.userRepository.findOne({
        where: { id: userDto.id },
      });
      if (!existingUser) {
        throw new NotFoundException('User not found');
      }

      userDto.avatarUrl = file
        ? `/public/uploads/${UploadFolder.USER}/${file.filename}`
        : '';
      const profilePayload = {
        ...userDto,
        updatedBy: updatedBy,
      };
      const profile = await this.userRepository.save({...existingUser, ...profilePayload});
      return {
        status: true,
        message: 'Update profile successfully',
        data: profile,
      };
    } catch (error) {
      this.logger.error(`Update profile error:${error.message}`, error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Cannot update profile');
    }
  }
}
