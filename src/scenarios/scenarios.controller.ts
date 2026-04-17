import {
  Body,
  Controller,
  createParamDecorator,
  Delete,
  ExecutionContext,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { JwtPayload } from '../auth/guards/jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateScenarioDto } from './dto/create-scenario.dto';
import { ScenarioResponseDto } from './dto/scenario-response.dto';
import { UpdateScenarioDto } from './dto/update-scenario.dto';
import { ScenariosService } from './scenarios.service';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as JwtPayload;
  },
);

@ApiTags('Scenarios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('scenarios')
export class ScenariosController {
  constructor(private readonly scenariosService: ScenariosService) {}

  @Get()
  @ApiOperation({ summary: 'Get all scenarios' })
  @ApiResponse({ status: 200, type: [ScenarioResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(): Promise<ScenarioResponseDto[]> {
    return this.scenariosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get scenario by id' })
  @ApiResponse({ status: 200, type: ScenarioResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Not found' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ScenarioResponseDto> {
    return this.scenariosService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a scenario' })
  @ApiResponse({ status: 201, type: ScenarioResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(
    @Body() dto: CreateScenarioDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<ScenarioResponseDto> {
    return this.scenariosService.create(dto, user.sub);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a scenario' })
  @ApiResponse({ status: 200, type: ScenarioResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateScenarioDto,
  ): Promise<ScenarioResponseDto> {
    return this.scenariosService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a scenario' })
  @ApiResponse({ status: 204, description: 'Deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Not found' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.scenariosService.remove(id);
  }
}
