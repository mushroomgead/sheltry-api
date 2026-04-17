import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateScenarioDto {
  @ApiProperty({ example: 'Login flow' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'active' })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiPropertyOptional({ example: 3 })
  @IsInt()
  @IsOptional()
  complexity?: number;

  @ApiPropertyOptional({ example: 'Tests the full login flow end to end.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'https://example.com/image.png' })
  @IsString()
  @IsOptional()
  image?: string;
}
