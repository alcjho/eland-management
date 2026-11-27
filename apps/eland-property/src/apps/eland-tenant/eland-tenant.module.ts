import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ElandTenantService } from './eland-tenant.service';
import { ElandTenantController } from './eland-tenant.controller';
import { Tenant } from './entities/tenant.entity';

@Module({
  // changed: provide the tenant repository to the service.
  imports: [TypeOrmModule.forFeature([Tenant])],
  controllers: [ElandTenantController],
  providers: [ElandTenantService],
})
export class ElandTenantModule {}
