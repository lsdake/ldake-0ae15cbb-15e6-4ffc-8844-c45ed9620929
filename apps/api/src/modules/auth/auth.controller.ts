// apps/api/src/modules/auth/auth.controller.ts
import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth') // base path
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login') // full path: /auth/login
  async login(
    @Body() body: { username: string; password: string },
  ) {
    const user = await this.authService.validateUser(body.username, body.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(user);
  }
}
