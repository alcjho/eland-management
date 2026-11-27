import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Index, OneToMany } from 'typeorm';
import { Property } from './property.entity';
import { Location } from '../apps/eland-location/entities/location.entity';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';
import { LeaseType } from '@eland-property/types/lease-type.type';
import { Possession } from './possession.entity';

@Index('idx_storage_unit_user_createdat', ['userId', 'createdAt'])
@Index('idx_storage_unit_owner_createdat', ['ownerId', 'createdAt'])
@Index('idx_storage_unit_property_createdat', ['propertyId', 'createdAt'])
@Index('idx_storage_unit_location_cityId', ['locationId'])
@Index('idx_storage_unit_location_provinceId', ['locationId'])
@Index('idx_storage_unit_location_countryId', ['locationId'])
@Entity('storage_units')
export class StorageUnit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid' })
  ownerId: string;

  @Column({ type: 'uuid' })
  propertyId: string;

  @ManyToOne(() => Property, (property) => property.storages, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'propertyId' })
  property: Property;

  @ManyToOne(() => Location, { nullable: true, eager: false })
  @JoinColumn({ name: 'locationId' })
  location: Location;

  @Column({ type: 'uuid', nullable: true })
  locationId: string;

  // changed: Possession now exposes the StorageUnit relation as storage
  @OneToMany(() => Possession, (possession) => possession.storage, { nullable: true, onDelete: 'SET NULL' })
  possessions: Possession[];

  @Column({ type: 'uuid', nullable: true })
  coverImageId: string;

  @Column({ type: 'uuid', nullable: true })
  coverThumbnailId: string;

  @Column({ type: 'enum', enum: ['unit', 'override', 'main'], nullable: true })
  addressSetup: String;

  @Column({ type: 'varchar', nullable: true })
  unitNo: string;

  @Column({ type: 'varchar', nullable: true })
  overrideZipCode: string;

  @Column({ type: 'uuid', nullable: true })
  albumId: string

  @Column({ type: 'enum', enum: LeaseLabel, default: LeaseLabel.STORAGE })
  leaseLabel: string;

  @Column({ type: 'boolean', default: false })
  isAssigned: boolean;

  @Column({ type: 'boolean', default: true })
  isMainAsset: boolean;

  @Column({ nullable: false })
  unitNumber: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  price: number;

  @Column({ type: 'enum', enum: LeaseType })
  leaseType: LeaseType;

  // --- Dimensions & Loading ---
  @Column({ type: 'float', comment: 'Width in meters/feet' })
  width: number;

  @Column({ type: 'float', comment: 'Length/Depth in meters/feet' })
  length: number;

  @Column({ type: 'float', comment: 'Clear ceiling height' })
  height: number;

  @Column({ 
    type: 'enum', 
    enum: ['ground-level', 'dock-high', 'ramp-access'], 
    default: 'ground-level',
    comment: 'Dock-high represents the standard 4ft truck loading height'
  })
  loadingType: string;

  @Column({ type: 'float', nullable: true, comment: 'Door opening height' })
  doorHeight: number;

  // --- Features & Specs ---
  @Column({ type: 'boolean', default: false, nullable: true })
  isClimateControlled: boolean;

  @Column({ type: 'boolean', default: false, nullable: true })
  hasElectricity: boolean;

  @Column({ type: 'boolean', default: false, nullable: true })
  isFireSuppressed: boolean;

  @Column({ type: 'boolean', default: false, nullable: true })
  driveUpAccess: boolean;

  @Column({ type: 'text', nullable: true })
  accessInstructions: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}