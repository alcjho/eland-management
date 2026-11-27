import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LeaseOfferStatus } from '@eland-property/types/lease-offer-status.type';
import { Lease } from './lease.entity';
import { RentalInquiry } from '../../eland-tenant/entities/rental-inquiry.entity';

@Entity('lease_offers')
export class LeaseOffer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => RentalInquiry, (inquiry) => inquiry.leaseOffer, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'inquiryId' })
  inquiry: RentalInquiry;

  @Column({ type: 'uuid' })
  inquiryId: string;

  @OneToOne(() => Lease, (lease) => lease.leaseOffer, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'leaseId' })
  lease: Lease;

  @Column({ type: 'uuid' })
  leaseId: string;

  @Column({ type: 'uuid' })
  createdByUserId: string;

  @Column({ type: 'uuid', nullable: true })
  documentId: string | null;

  @Column({
    type: 'enum',
    enum: LeaseOfferStatus,
    default: LeaseOfferStatus.DRAFT,
  })
  status: LeaseOfferStatus;

  @Column({ type: 'timestamptz', nullable: true })
  offeredAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  respondedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}