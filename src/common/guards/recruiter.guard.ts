import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from '@nestjs/common';
import { Recruiter } from '../../recruiter/entity/recruiter.entity';
import { RecruiterService } from '../../recruiter/recruiter.service';

export interface RecruiterRequest extends Request {
  recruiter: Recruiter;
}

export interface RecruiterJwtPayload {
  id: string;
  [key: string]: any;
}

@Injectable()
export class RecruiterGuard implements CanActivate {
  constructor(
    private readonly recruiterService: RecruiterService,
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RecruiterRequest>();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('Missing authorization header');
    }

    const [scheme, token] = authHeader.split(' ');

    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException(
        'Invalid authorization header format. Expected "Bearer <token>"',
      );
    }

    let payload: RecruiterJwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<RecruiterJwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (!payload?.id) {
      throw new UnauthorizedException('Malformed token payload');
    }

    const recruiter = await this.recruiterService.findById(payload.id);

    if (!recruiter) {
      throw new UnauthorizedException('Recruiter profile not found');
    }

    request.recruiter = recruiter;
    return true;
  }
}
