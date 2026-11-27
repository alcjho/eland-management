// src/property/entities/room.entity.ts
import { Entity, Column, ManyToOne, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, OneToMany } from 'typeorm';
import { Lodge } from './lodge.entity';
import { Property } from './property.entity';
import { LeaseLabel } from '../types/leaseLabel.type';
import { LeaseType } from '../types/lease-type.type';
import { CurrencyType } from '../types/currency.type';
import { Possession } from './possession.entity';
import { Amenity } from './amenity.entity';
import { Parking } from './parking.entity';

@Index('idx_room_user_createdat', ['userId', 'createdAt'])
@Index('idx_room_owner_createdat', ['ownerId', 'createdAt'])
@Index('idx_room_property_createdat', ['propertyId', 'createdAt'])
@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: false })
  userId: string;

  @Column({ type: 'uuid', nullable: false })
  ownerId: string;

  @Column({ type: 'uuid', nullable: true })
  tenantUserId: string;

  @ManyToOne(() => Property, (property) => property.rooms, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'propertyId' })
  property: Property;

  @Column({ type: 'uuid', nullable: false })
  propertyId: string;

  @Column({ type: 'uuid', nullable: true })
  coverImageId: string;

  @Column({ type: 'uuid', nullable: true })
  coverThumbnailId: string;
  
  @ManyToOne(() => Lodge, (lodge) => lodge.rooms, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'lodge_id' })
  lodge: Lodge;

  @Column({ name: 'lodge_id', type: 'uuid', nullable: true })
  lodgeId: string | null;

  // changed: OneToMany options contain inverse-relation configuration only
  @OneToMany(() => Possession, (possession) => possession.room)
  possessions: Possession[];

  @OneToMany(() => Amenity, (amenity) => amenity.room)
  amenities: Amenity[];

  @OneToMany(() => Parking, (parking) => parking.room)
  parkings: Parking[];

  @Column()
  size: string;

  @Column({ type: 'varchar' })
  type: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: 'available' })
  status: string;

  @Column({ name: 'currency', type: 'enum', enum: CurrencyType, default: CurrencyType.CAD })
  currency: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'boolean', default: false })
  isAssigned: boolean;

  @Column({ default: false })
  isMainAsset: boolean;

  @Column({ type: 'enum', enum: LeaseLabel, nullable: false, default: LeaseLabel.ROOM })
  leaseLabel: string;

  @Column({ type: 'enum', enum: LeaseType, default: LeaseType.MONTHLY })
  leaseType: LeaseType;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}