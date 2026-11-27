import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LeaseTenantRole } from '@eland-property/types/lease-tenant-role.type';
import { Tenant } from '../../eland-tenant/entities/tenant.entity';
import { Lease } from './lease.entity';

@Entity('lease_tenants')
@Index('UQ_lease_tenants_lease_tenant', ['leaseId', 'tenantId'], { unique: true })
@Index('UQ_lease_tenants_principal', ['leaseId'], {
  unique: true,
  where: '"role" = \'principal\'',
})
export class LeaseTenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => Lease, (lease) => lease.tenantMemberships, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'leaseId' })
  lease: Lease;

  @Column({ type: 'uuid' })
  leaseId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.leaseMemberships, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  @Column({ type: 'uuid' })
  tenantId: string;

  @Column({ type: 'enum', enum: LeaseTenantRole })
  role: LeaseTenantRole;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}