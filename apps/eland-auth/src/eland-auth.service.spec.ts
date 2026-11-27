jest.mock('uuid', () => ({ v4: () => 'generated-token' }));

import { BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as crypto from 'crypto';
import { ElandMailService } from '@eland-library/eland-mail.service';
import { ElandAuthService } from './eland-auth.service';
import { Manager } from './entities/manager.entity';
import { Owner } from './entities/owner.entity';
import { Role } from './entities/role.entity';
import { Tenant } from './entities/tenant.entity';
import { User } from './entities/user.entity';

const hash = (value: string) =>
  crypto.createHash('sha256').update(value).digest('hex');

describe('ElandAuthService password reset', () => {
  let service: ElandAuthService;
  let userRepository: {
    findOne: jest.Mock;
    save: jest.Mock;
    update: jest.Mock;
  };
  let mailService: {
    sendPasswordResetEmail: jest.Mock;
    sendActivationEmail: jest.Mock;
  };

  beforeEach(async () => {
    userRepository = { findOne: jest.fn(), save: jest.fn(), update: jest.fn() };
    mailService = {
      sendPasswordResetEmail: jest.fn(),
      sendActivationEmail: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ElandAuthService,
        { provide: getRepositoryToken(User), useValue: userRepository },
        { provide: getRepositoryToken(Role), useValue: { findOne: jest.fn() } },
        {
          provide: getRepositoryToken(Owner),
          useValue: { create: jest.fn(), save: jest.fn() },
        },
        {
          provide: getRepositoryToken(Manager),
          useValue: { create: jest.fn(), save: jest.fn() },
        },
        {
          provide: getRepositoryToken(Tenant),
          useValue: { create: jest.fn(), save: jest.fn() },
        },
        { provide: ElandMailService, useValue: mailService },
        {
          provide: JwtService,
          useValue: { sign: jest.fn(), verify: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<ElandAuthService>(ElandAuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it.each(['admin', 'owner', 'manager', 'tenant'])(
    'sends a reset link and stores a hashed token for %s users',
    async (roleName) => {
      const user: any = {
        id: 'user-id',
        email: `${roleName}@example.com`,
        role: { name: roleName },
      };
      userRepository.findOne.mockResolvedValue(user);

      const response = await service.forgotPassword(user.email);

      expect(response.success).toBe(true);
      expect(mailService.sendPasswordResetEmail).toHaveBeenCalledTimes(1);
      expect(mailService.sendPasswordResetEmail.mock.calls[0][0]).toBe(
        user.email,
      );

      const sentToken = mailService.sendPasswordResetEmail.mock.calls[0][1];
      expect(user.passwordResetToken).toBe(hash(sentToken));
      expect(user.passwordResetExpiresAt.getTime()).toBeGreaterThan(
        Date.now() + 59 * 60 * 1000,
      );
      expect(userRepository.save).toHaveBeenCalledWith(user);
    },
  );

  it('does not reveal whether an email is registered', async () => {
    userRepository.findOne.mockResolvedValue(null);

    const response = await service.forgotPassword('unknown@example.com');

    expect(response.success).toBe(true);
    expect(mailService.sendPasswordResetEmail).not.toHaveBeenCalled();
    expect(userRepository.save).not.toHaveBeenCalled();
  });

  it('resets the password and clears the token for a valid token', async () => {
    userRepository.update.mockResolvedValue({ affected: 1 });

    const response = await service.resetPassword({
      token: 'valid-token',
      newPassword: 'new-password',
    });

    expect(response.success).toBe(true);
    const [criteria, values] = userRepository.update.mock.calls[0];
    expect(criteria.passwordResetToken).toBe(hash('valid-token'));
    expect(criteria.passwordResetExpiresAt).toBeDefined();
    expect(values).toEqual({
      password: hash('new-password'),
      passwordResetToken: null,
      passwordResetExpiresAt: null,
    });
  });

  it('rejects an invalid or expired token', async () => {
    userRepository.update.mockResolvedValue({ affected: 0 });

    await expect(
      service.resetPassword({
        token: 'expired-token',
        newPassword: 'new-password',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('clears the reset token when the password is changed while signed in', async () => {
    const user = {
      id: 'user-id',
      password: hash('old-password'),
      passwordResetToken: 'stale-token',
      passwordResetExpiresAt: new Date(),
    };
    userRepository.findOne.mockResolvedValue(user);
    userRepository.save.mockImplementation(async (value) => value);

    await service.changePassword(user.id, {
      currentPassword: 'old-password',
      newPassword: 'new-password',
    });

    expect(user.password).toBe(hash('new-password'));
    expect(user.passwordResetToken).toBeNull();
    expect(user.passwordResetExpiresAt).toBeNull();
  });
});
