import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { RefreshToken } from 'src/entities/refresh-token.entity';
import { AccountRole, User } from 'src/entities/user.entity';
import { DataSource, Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import type { Request } from 'express';
import { Account } from 'src/entities/account.entity';
import { AiMonitoringSubscription } from '@/entities/ai-monitoring-subscription.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    @InjectRepository(AiMonitoringSubscription)
    private readonly subscriptionRepo: Repository<AiMonitoringSubscription>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
  ) {}

  async login(loginDto: LoginDto, request: Request) {
    try {
      const { email, password } = loginDto;
      const account = await this.accountRepository.findOne({
        where: { email },
        select: ['id', 'email', 'password', 'role'],
      });
      if (!account) {
        throw new UnauthorizedException('Invalid email!');
      }

      const user = await this.userRepository.findOne({
        where: { accountId: account.id },
        select: ['id', 'fullName'],
      });

      const isPasswordValid = await bcrypt.compare(password, account.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid password!');
      }

      const payload = {
        accountId: account.id,
        username: account.email,
        role: account.role,
      };
      const result = await this.generateTokens(payload, request);

      const hasAiMonitoring = await this.subscriptionRepo.findOne({
        where: { accountId: account.id },
      });

      const resposiveData = {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: {
          id: account.id,
          userId: user?.id,
          fullName: user?.fullName,
          email: account.email,
          role: account.role,
          aiMonitoring: hasAiMonitoring ? true : false,
        },
      };
      return {
        status: true,
        message: 'Login successful',
        data: resposiveData,
      };
    } catch (error) {
      this.logger.error(`Login error: ${error.message}`, error.stack);
      if (
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new BadRequestException('Login failed');
    }
  }

  async register(registerDto: RegisterDto) {
    const { email, password, confirmPassword, role } = registerDto;
    if (password !== confirmPassword) {
      throw new BadRequestException(
        'Password must match confirmation password',
      );
    }
    try {
      return await this.dataSource.transaction(
        async (transactionalEntityManager) => {
          const accountRepo = transactionalEntityManager.getRepository(Account);
          const existingAccount = await accountRepo.exists({
            where: { email },
          });
          if (existingAccount) {
            throw new ConflictException(`Username has been used`);
          }

          const hashedPassword = await bcrypt.hash(password, 10);
          const newAccount = accountRepo.create({
            email,
            password: hashedPassword,
            role: role ? role : AccountRole.USER,
          });
          await accountRepo.save(newAccount);

          return {
            status: true,
            message: 'Register successfully.',
          };
        },
      );
    } catch (error) {
      this.logger.error(`Registration error: ${error.message}`, error.stack);
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException('Registration failed');
    }
  }

  async logout(refreshToken: string) {
    try {
      const tokenRecord = await this.refreshTokenRepository.findOne({
        where: { token: refreshToken },
      });
      await this.refreshTokenRepository.save({
        ...tokenRecord,
        ...{
          token: refreshToken,
          isRevoked: true,
        },
      });

      return {
        status: true,
        message: 'Logout successfully',
      };
    } catch (error) {
      throw new BadRequestException('Logout failed');
    }
  }

  async generateTokens(
    payload: {
      username: string;
      role: AccountRole;
      accountId: string;
    },
    request: Request,
  ) {
    const accessToken = await this.generateAccessToken(
      payload.accountId,
      payload.username,
      payload.role,
    );
    const refreshToken = await this.generateRefreshToken(
      payload.accountId,
      payload.username,
      payload.role,
    );
    const newRefreshToken = {
      accountId: payload.accountId,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'] || 'unknown',
    };
    await this.refreshTokenRepository.save(newRefreshToken);

    return { accessToken, refreshToken };
  }

  private async generateAccessToken(
    id: string,
    username: string,
    role: AccountRole,
  ): Promise<string> {
    const payload = {
      id,
      username,
      role,
      type: 'access',
    };

    return this.jwtService.sign(payload, {
      expiresIn: '1d',
      secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
    });
  }

  private async generateRefreshToken(
    id: string,
    username: string,
    role: AccountRole,
  ): Promise<string> {
    const payload = {
      id,
      username,
      role,
      type: 'refresh',
    };

    return this.jwtService.sign(payload, {
      expiresIn: '7d',
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
    });
  }

  async refreshAccessToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      }) as { id: string; username: string; role: AccountRole; type: string };

      const refreshTokenRecord = await this.refreshTokenRepository.findOne({
        where: { token: refreshToken },
        select: ['token'],
      });
      if (!refreshTokenRecord) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const newAccessToken = await this.generateAccessToken(
        payload.id,
        payload.username,
        payload.role,
      );

      return { accessToken: newAccessToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
