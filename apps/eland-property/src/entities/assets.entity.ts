import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AssetType } from '../types/asset-type.type';
import { Location } from '@eland-property/apps/eland-location/entities/location.entity';
import { AssetAddressResolver } from '@eland-property/interfaces/asset-address-resolver';
import { AddressSetup } from '@eland-property/types/address-setup';

@Entity('assets')
@Index('idx_assets_user_createdAt', ['userId', 'createdAt'])
@Index('idx_assets_user_feed', ['userId', 'createdAt'])
export class Assets implements AssetAddressResolver {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  assetId: string;

  @Column({ type: 'enum', enum: AssetType })
  type: AssetType;

  @Column()
  userId: string;

  @Column()
  ownerId: string;

  @Column({ nullable: true })
  name: string;

  @Column({ type: 'uuid', nullable: true })
  coverImageId: string;

  @Column({ type: 'uuid', nullable: true })
  coverThumbnailId: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  locationId: string;

  @ManyToOne(() => Location, { nullable: true, eager: false })
  @JoinColumn({ name: 'locationId' })
  location: Location;

  @Column({ type: 'enum', enum: AddressSetup, nullable: true })
  addressSetup: AddressSetup;

  @Column({ type: 'varchar', nullable: true })
  unitNo: string;

  @Column({ type: 'varchar', nullable: true })
  overrideZipCode: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  streetNo: string;

  @Column({ nullable: true })
  streetName: string;

  @Column({ nullable: true })
  cityName: string;

  @Column({ nullable: true })
  provinceName: string;

  @Column({ nullable: true })
  countryName: string;

  @Column({ nullable: true })
  zipcode: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}