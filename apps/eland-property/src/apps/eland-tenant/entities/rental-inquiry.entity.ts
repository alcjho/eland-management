import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Assets } from '@eland-property/entities/assets.entity';
import { RentalInquiryStatus } from '@eland-property/types/rental-inquiry-status.type';
import { LeaseOffer } from '../../eland-lease/entities/lease-offer.entity';

@Entity('rental_inquiries')
@Index('IDX_rental_inquiries_user_created', ['userId', 'createdAt'])
@Index('IDX_rental_inquiries_asset_status', ['assetId', 'status'])
export class RentalInquiry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => Assets, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'assetId' })
  asset: Assets;

  @Column({ type: 'uuid' })
  assetId: string;

  @Column({ type: 'text', nullable: true })
  message: string | null;

  @Column({
    type: 'enum',
    enum: RentalInquiryStatus,
    default: RentalInquiryStatus.SUBMITTED,
  })
  status: RentalInquiryStatus;

  @Column({ type: 'timestamptz', nullable: true })
  visitScheduledAt: Date | null;

  @OneToOne(() => LeaseOffer, (offer) => offer.inquiry)
  leaseOffer: LeaseOffer | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}