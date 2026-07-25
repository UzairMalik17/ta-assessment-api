import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Candidate } from '../../candidate/entity/candidate.entity';
import { CandidateService } from '../../candidate/Candidate.service';

export interface CandidateRequest extends Request {
  candidate: Candidate;
}

export interface CandidateJwtPayload {
  id: string;
  [key: string]: any;
}

@Injectable()
export class CandidateGuard implements CanActivate {
  constructor(
    private readonly candidateService: CandidateService,
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<CandidateRequest>();
    const headerVal = request.headers['x-candidate-token'] as
      string | string[] | undefined;

    const token = Array.isArray(headerVal) ? headerVal[0] : headerVal;

    if (!token) {
      throw new UnauthorizedException('Missing candidate assessment token');
    }

    let payload: CandidateJwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<CandidateJwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (!payload?.id) {
      throw new UnauthorizedException('Malformed token payload');
    }

    const candidate = await this.candidateService.findById(payload.id);

    request.candidate = candidate;
    return true;
  }
}
