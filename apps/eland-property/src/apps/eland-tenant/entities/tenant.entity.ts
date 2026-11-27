import {
    Column,
    CreateDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Sexe } from '../../../types/tenant-sexe.type';
import { TenantStatus } from '../../../types/tenant-status.type';
import { LeaseTenant } from '../../eland-lease/entities/lease-tenant.entity';

@Entity('tenants')
export class Tenant {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    userId: string;

    @Column({ type: 'uuid' })
    propertyId: string;

    @Column({ type: 'uuid', nullable: true })
    assetId: string | null;

    @Column({ type: 'varchar', length: 120 })
    name: string;

    @Column({ type: 'varchar', length: 120 })
    firstName: string;

    @Column({ type: 'varchar', length: 40, nullable: true })
    title: string | null;

    @Column({ type: 'enum', enum: Sexe, nullable: true })
    sexe: Sexe | null;

    @Column({ type: 'text', nullable: true })
    previousAddress: string | null;

    @Column({ type: 'uuid', nullable: true })
    pictureId: string | null;

    @Column({ type: 'int', default: 1 })
    dependants: number;

    @OneToMany(() => LeaseTenant, (membership) => membership.tenant)
    leaseMemberships: LeaseTenant[];

    @Column({ type: 'enum', enum: TenantStatus, default: TenantStatus.INACTIVE })
    status: TenantStatus;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
