import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateElandTenantDto } from './dto/create-eland-tenant.dto';
import { UpdateElandTenantDto } from './dto/update-eland-tenant.dto';
import { Tenant } from './entities/tenant.entity';

@Injectable()
export class ElandTenantService {
  // changed: use the tenant repository for persisted CRUD operations.
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
  ) {}

  create(createElandTenantDto: CreateElandTenantDto) {
    return 'This action adds a new elandTenant';
  }

  findAll(): Promise<Tenant[]> {
    return this.tenantRepository.find();
  }

  async findOne(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({ where: { id } });
    if (!tenant) {
      throw new NotFoundException(`Tenant with id ${id} not found`);
    }
    return tenant;
  }

  async update(id: string, updateElandTenantDto: UpdateElandTenantDto): Promise<Tenant> {
    const tenant = await this.tenantRepository.preload({
      id,
      ...updateElandTenantDto,
    });
    if (!tenant) {
      throw new NotFoundException(`Tenant with id ${id} not found`);
    }
    return this.tenantRepository.save(tenant);
  }

  async remove(id: string): Promise<Tenant> {
    const tenant = await this.findOne(id);
    return this.tenantRepository.remove(tenant);
  }
}
