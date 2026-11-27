import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LeaseType } from '@eland-property/types/lease-type.type';
import { LeaseStatus } from '@eland-property/types/lease-status.type';
import { LeaseTenant } from './lease-tenant.entity';
import { LeaseOffer } from './lease-offer.entity';

@Entity('leases')
export class Lease {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 128 })
  assetId: string;

  @Column({ type: 'enum', enum: LeaseType })
  leaseType: LeaseType;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date | null;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  rentAmount: string;

  @Column({ type: 'varchar', length: 3 })
  currencyCode: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  securityDeposit: string;

  @Column({ type: 'smallint', nullable: true })
  paymentDueDay: number | null;

  @Column({ type: 'enum', enum: LeaseStatus, default: LeaseStatus.DRAFT })
  status: LeaseStatus;

  @Column({ type: 'text', nullable: true })
  terms: string | null;

  @OneToMany(() => LeaseTenant, (membership) => membership.lease)
  tenantMemberships: LeaseTenant[];

  @OneToOne(() => LeaseOffer, (offer) => offer.lease)
  leaseOffer: LeaseOffer | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}