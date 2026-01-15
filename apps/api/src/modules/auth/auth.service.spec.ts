import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../../modules/users/users.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUser = {
    id: 1,
    username: 'testuser',
    password: 'password',
    roles: [{
      id: '2',
      name: 'ADMIN',
      permissions: []
    }],
    organization: {
      id: '1',
      name: 'Test Org',
      children: [],
      users: []
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByUsername: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mocked-jwt-token'),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  describe('validateUser', () => {
    it('should return user without password when credentials are valid', async () => {
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await authService.validateUser('testuser', 'password');

      expect(result).toEqual({
        id: 1,
        username: 'testuser',
        roles: [{ id: '2', name: 'ADMIN', permissions: [] }],
        organization: { id: '1', name: 'Test Org', children: [], users: [] },
      });
      expect(usersService.findByUsername).toHaveBeenCalledWith('testuser');
      expect(bcrypt.compare).toHaveBeenCalledWith('password', 'password');
    });

    it('should return null when user is not found', async () => {
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(null);

      const result = await authService.validateUser('nonexistent', 'password');

      expect(result).toBeNull();
      expect(usersService.findByUsername).toHaveBeenCalledWith('nonexistent');
    });

    it('should return null when password is invalid', async () => {
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      const result = await authService.validateUser('testuser', 'wrongpassword');

      expect(result).toBeNull();
      expect(usersService.findByUsername).toHaveBeenCalledWith('testuser');
      expect(bcrypt.compare).toHaveBeenCalledWith('wrongpassword', 'password');
    });
  });

  describe('login', () => {
    it('should return access token with user payload', async () => {
      const result = await authService.login(mockUser);

      expect(result).toEqual({ access_token: 'mocked-jwt-token' });
      expect(jwtService.sign).toHaveBeenCalledWith({
        username: 'testuser',
        sub: 1,
        roles: ['ADMIN'],
        organizationId: '1',
      });
    });

    it('should handle user without organization', async () => {
      const userWithoutOrg = { ...mockUser, organization: null };
      const result = await authService.login(userWithoutOrg);

      expect(result).toEqual({ access_token: 'mocked-jwt-token' });
      expect(jwtService.sign).toHaveBeenCalledWith({
        username: 'testuser',
        sub: 1,
        roles: ['ADMIN'],
        organizationId: null,
      });
    });
  });

  describe('loginWithCredentials', () => {
    it('should return access token when credentials are valid', async () => {
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await authService.loginWithCredentials('testuser', 'password');

      expect(result).toEqual({ access_token: 'mocked-jwt-token' });
    });

    it('should throw UnauthorizedException when credentials are invalid', async () => {
      jest.spyOn(usersService, 'findByUsername').mockResolvedValue(null);

      await expect(authService.loginWithCredentials('testuser', 'wrongpassword'))
        .rejects.toThrow(UnauthorizedException);
    });
  });
});
