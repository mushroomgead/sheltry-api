import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';

const mockRepository = () => ({
  findOneBy: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
});

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useFactory: mockRepository },
      ],
    }).compile();

    service = module.get(UsersService);
    repo = module.get(getRepositoryToken(User));
  });

  describe('findByUsername', () => {
    it('returns user when found', async () => {
      const user = { id: '1', username: 'alice@example.com', password: 'hashed' } as User;
      repo.findOneBy.mockResolvedValue(user);

      const result = await service.findByUsername('alice@example.com');

      expect(repo.findOneBy).toHaveBeenCalledWith({ username: 'alice@example.com' });
      expect(result).toBe(user);
    });

    it('returns null when not found', async () => {
      repo.findOneBy.mockResolvedValue(null);

      const result = await service.findByUsername('ghost@example.com');

      expect(result).toBeNull();
    });
  });

  describe('register', () => {
    it('creates a user with hashed password', async () => {
      repo.findOneBy.mockResolvedValue(null);
      const created = { username: 'alice@example.com', password: 'hashed' } as User;
      repo.create.mockReturnValue(created);
      repo.save.mockResolvedValue(created);

      await service.register({ username: 'alice@example.com', password: 'secret' });

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({ username: 'alice@example.com' }),
      );
      const savedPassword = repo.create.mock.calls[0][0]?.password as string;
      expect(await bcrypt.compare('secret', savedPassword)).toBe(true);
      expect(repo.save).toHaveBeenCalledWith(created);
    });

    it('throws ConflictException when username already exists', async () => {
      repo.findOneBy.mockResolvedValue({ id: '1', username: 'alice@example.com', password: 'x' } as User);

      await expect(
        service.register({ username: 'alice@example.com', password: 'secret' }),
      ).rejects.toThrow(ConflictException);

      expect(repo.save).not.toHaveBeenCalled();
    });
  });
});
