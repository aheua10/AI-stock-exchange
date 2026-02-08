import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { readFileSync } from 'fs';
import { UsersService } from '../users/users.service';
import { JwtPayloadDto } from '@ai-stock-exchange/contracts';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    const publicKeyPath = configService.get<string>('JWT_PUBLIC_KEY_PATH', './keys/jwt.pub');
    const publicKey = readFileSync(publicKeyPath, 'utf8');
    const cookieName = configService.get<string>('AUTH_COOKIE_NAME', 'access_token');
    const cookieExtractor = (req: Request): string | null => {
      if (!req) return null;
      // Prefer cookie-parser injected cookies when available
      const directCookie = (req as any)?.cookies?.[cookieName];
      if (directCookie) return directCookie;

      // Fallback to parsing the raw cookie header
      const raw = req.headers?.cookie;
      if (!raw) return null;
      const match = raw
        .split(';')
        .map((c) => c.trim())
        .find((c) => c.startsWith(`${cookieName}=`));
      if (!match) return null;
      return decodeURIComponent(match.substring(cookieName.length + 1));
    };

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        cookieExtractor,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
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
