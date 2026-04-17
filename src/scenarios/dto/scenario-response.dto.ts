import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ScenarioResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty() status: string;
  @ApiPropertyOptional() complexity: number | null;
  @ApiPropertyOptional() description: string | null;
  @ApiPropertyOptional() image: string | null;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
  @ApiProperty() userId: string;
}
