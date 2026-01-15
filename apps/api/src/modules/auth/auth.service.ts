// apps/api/src/modules/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  // Validate the username/password
  async validateUser(username: string, password: string) {
    const user = await this.usersService.findByUsername(username);

    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }


  // Called after validateUser to generate JWT
  async login(user: any) {
    const payload = {
      username: user.username,
      sub: user.id,
      roles: user.roles.map((r: { name: string }) => r.name),
      organizationId: user.organization?.id || null,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  // Convenience method for full login flow
  async loginWithCredentials(username: string, password: string) {
    const user = await this.validateUser(username, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.login(user);
  }
}
