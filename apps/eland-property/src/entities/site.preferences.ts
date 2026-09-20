import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AssetType } from '../types/asset-type.type';
import { Location } from '@eland-property/apps/eland-location/entities/location.entity';
import { AssetAddressResolver } from '@eland-property/interfaces/asset-address-resolver';
import { AddressSetup } from '@eland-property/types/address-setup';

@Entity('assets')
@Index('idx_assets_user_createdAt', ['userId', 'createdAt'])
@Index('idx_assets_user_feed', ['userId', 'createdAt'])
export class SitePreferences {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  ownerId: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}