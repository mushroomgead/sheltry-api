import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

const mockUsersService = () => ({
  findByUsername: jest.fn(),
});

const mockJwtService = () => ({
  sign: jest.fn().mockReturnValue('signed-token'),
});

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useFactory: mockUsersService },
        { provide: JwtService, useFactory: mockJwtService },
      ],
    }).compile();

    service = module.get(AuthService);
    usersService = module.get(UsersService);
    jwtService = module.get(JwtService);
  });

  describe('login', () => {
    it('returns access_token on valid credentials', async () => {
      const hashed = await bcrypt.hash('secret', 10);
      usersService.findByUsername.mockResolvedValue({
        id: 'uuid-1',
        username: 'alice@example.com',
        password: hashed,
      });

      const result = await service.login({ username: 'alice@example.com', password: 'secret' });

      expect(jwtService.sign).toHaveBeenCalledWith({ sub: 'uuid-1', username: 'alice@example.com' });
      expect(result).toEqual({ access_token: 'signed-token' });
    });

    it('throws UnauthorizedException when user not found', async () => {
      usersService.findByUsername.mockResolvedValue(null);

      await expect(
        service.login({ username: 'ghost@example.com', password: 'secret' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException on wrong password', async () => {
      const hashed = await bcrypt.hash('correct', 10);
      usersService.findByUsername.mockResolvedValue({
        id: 'uuid-1',
        username: 'alice@example.com',
        password: hashed,
      });

      await expect(
        service.login({ username: 'alice@example.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
