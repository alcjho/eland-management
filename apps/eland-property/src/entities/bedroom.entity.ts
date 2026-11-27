// src/property/entities/bedroom.entity.ts
import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, OneToMany } from 'typeorm';
import { Lodge } from './lodge.entity';
import { LeaseLabel } from '../types/leaseLabel.type';
import { Location } from '../apps/eland-location/entities/location.entity';
import { Property } from './property.entity';
import { BedroomType } from '../types/bedroom-type.type';
import { LeaseType } from '../types/lease-type.type';
import { CurrencyType } from '../types/currency.type';
import { Possession } from './possession.entity';
import { Parking } from './parking.entity';
import { Amenity } from './amenity.entity';

@Index('idx_bedroom_user_createdat', ['userId', 'createdAt'])
@Index('idx_bedroom_owner_createdat', ['ownerId', 'createdAt'])
@Index('idx_bedroom_property_createdat', ['propertyId', 'createdAt'])
@Index('idx_bedroom_location_cityId', ['locationId'])
@Index('idx_bedroom_location_provinceId', ['locationId'])
@Index('idx_bedroom_location_countryId', ['locationId'])
@Entity('bedrooms')
export class Bedroom {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Generated via uuidv7() in service
  
  @Column({ type: 'uuid', nullable: false })
  userId: string;

  @Column({ type: 'uuid', nullable: false })
  ownerId: string;

  @Column({ nullable: true })
  tenantUserId: string;

  @ManyToOne(() => Property, (property) => property.bedrooms, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'propertyId' })
  property: Property;

  @Column({ type: 'uuid', nullable: false })
  propertyId: string;

  @ManyToOne(() => Lodge, (lodge) => lodge.bedrooms, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'lodgeId' })
  lodge: Lodge;

  @OneToMany(() => Possession, (possession) => possession.bedroom)
  possessions: Possession[];

  @OneToMany(() => Parking, (parking) => parking.bedroom, { nullable: true, onDelete: 'SET NULL' })
  parkings: Parking[];

  @OneToMany(() => Amenity, (amenity) => amenity.bedroom, { nullable: true, onDelete: 'SET NULL' })
  amenities: Amenity[];

  @Column({ type: 'uuid', nullable: true })
  lodgeId: string;

  @ManyToOne(() => Location, { nullable: true, eager: false })
  @JoinColumn({ name: 'locationId' })
  location: Location;

  @Column({ type: 'uuid', nullable: true })
  locationId: string;

  @Column({ type: 'uuid', nullable: true })
  coverImageId: string;

  @Column({ type: 'uuid', nullable: true })
  coverThumbnailId: string;
  
  @Column()
  bedroomSize: string;

  @Column({ type: 'enum', enum: BedroomType, default: BedroomType.OTHER })
  bedroomType: string;

  @Column({ type: 'text', nullable: true })
  floorNumber: string;

  @Column({ type: 'text', nullable: true })
  bedroomNumber: string;

  @Column({ default: 'available' })
  status: string;

  @Column({ name: 'currency', type: 'enum', enum: CurrencyType, default: CurrencyType.CAD })
  currency: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  price: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'boolean', default: false })
  isAssigned: boolean;

  @Column({ default: true })
  isMainAsset: boolean;

  @Column({ type: 'enum', enum: LeaseLabel, default: LeaseLabel.BEDROOM })
  leaseLabel: string;

  @Column({ type: 'enum', enum: LeaseType })
  leaseType: LeaseType;

  @CreateDateColumn()
  createdAt: Date;
  
  @UpdateDateColumn()
  updatedAt: Date;
}