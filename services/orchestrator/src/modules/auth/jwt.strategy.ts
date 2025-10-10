import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { readFileSync } from 'fs';
import { join } from 'path';
import { UsersService } from '../users/users.service';
import { JwtPayloadDto } from '@ai-stock-exchange/contracts';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    const publicKeyPath = configService.get<string>('JWT_PUBLIC_KEY_PATH', './keys/jwt.pub');
    const publicKey = readFileSync(publicKeyPath, 'utf8');

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: publicKey,
      algorithms: ['RS256'],
      audience: configService.get<string>('JWT_AUDIENCE', 'trading-app'),
      issuer: configService.get<string>('JWT_ISSUER', 'orchestrator'),
    });
  }

  async validate(payload: JwtPayloadDto) {
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('User account is not active');
    }

    return {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
