import {
  IsUrl,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Matches,
} from 'class-validator';

export class CreateSubmissionDto {
  @IsNotEmpty()
  @MaxLength(500, { message: 'Link must not exceed 500 characters' })
  @IsUrl(
    {
      protocols: ['http', 'https'], // 1. Restrict to safe web protocols ONLY
      require_protocol: true,
      require_valid_protocol: true,
    },
    { message: 'Link must be a valid HTTP or HTTPS URL' },
  )
  link!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'fileName must not exceed 255 characters' })
  @Matches(/^[a-zA-Z0-9_\-./]+$/, {
    message: 'fileName contains invalid characters or unsafe path sequences',
  })
  @Matches(/^(?!\.\.)/, {
    message: 'fileName cannot contain parent directory navigation (..)',
  })
  fileName?: string;

  @IsString()
  timeTaken!: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  challenges?: string;
}
