import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateScenarioDto } from './dto/create-scenario.dto';
import { UpdateScenarioDto } from './dto/update-scenario.dto';
import { Scenario } from './scenario.entity';

@Injectable()
export class ScenariosService {
  constructor(
    @InjectRepository(Scenario)
    private readonly scenarioRepository: Repository<Scenario>,
  ) {}

  findAll(): Promise<Scenario[]> {
    return this.scenarioRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Scenario> {
    const scenario = await this.scenarioRepository.findOneBy({ id });
    if (!scenario) {
      throw new NotFoundException(`Scenario ${id} not found`);
    }
    return scenario;
  }

  create(dto: CreateScenarioDto, userId: string): Promise<Scenario> {
    const entity = this.scenarioRepository.create({ ...dto, userId });
    return this.scenarioRepository.save(entity);
  }

  async update(id: string, dto: UpdateScenarioDto): Promise<Scenario> {
    const scenario = await this.findOne(id);
    Object.assign(scenario, dto);
    return this.scenarioRepository.save(scenario);
  }

  async remove(id: string): Promise<void> {
    const scenario = await this.findOne(id);
    await this.scenarioRepository.remove(scenario);
  }
}
