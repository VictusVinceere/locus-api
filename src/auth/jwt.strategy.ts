import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Role } from './role.enum';

export interface JwtPayload {
  sub: number;
  username: string;
  role: Role;
}

export interface AuthUser {
  userId: number;
  username: string;
  role: Role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not set — check your .env file');
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  // Whatever this returns becomes req.user
  async validate(payload: JwtPayload): Promise<AuthUser> {
    return {
      userId: payload.sub,
      username: payload.username,
      role: payload.role,
    };
  }
}
