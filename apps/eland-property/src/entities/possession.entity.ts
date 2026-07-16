// src/property/entities/possession.entity.ts
import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { Property } from './property.entity';
import { Lodge } from './lodge.entity';
import { LeaseLabel } from '../types/leaseLabel.type';
import { Parking } from './parking.entity';
import { Bedroom } from './bedroom.entity';
import { Amenity } from './amenity.entity';

@Index('idx_possession_user_createdat', ['userId', 'createdAt'])
@Index('idx_possession_owner_createdat', ['ownerId', 'createdAt'])
@Entity('possessions')
export class Possession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ type: 'uuid', nullable: false })
  ownerId: string;

  @Column({ type: 'uuid', nullable: false })
  propertyId: string;

  @ManyToOne(() => Property, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'property_id' })
  property: Property;

  @Column({ name: 'assetId', type: 'uuid', nullable: true })
  assetId: string;

  @Column({ type: 'uuid', nullable: true })
  coverImageId: string;

  @Column({ type: 'uuid', nullable: true })
  coverThumbnailId: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: ['Furniture', 'Appliance', 'Electronic', 'other'] })
  category: string;

  @Column({ type: 'enum', enum: ['new', 'good', 'to be fixed'], default: 'good' })
  condition: string;

  @Column({ type: 'float', nullable: true })
  value: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'boolean', default: false })
  isAssigned: boolean;

  @Column({ type: 'boolean', default: false })
  isMainAsset: boolean;

  @Column({ type: 'enum', enum: LeaseLabel, default: LeaseLabel.POSSESSION })
  leaseLabel: string;
  
  @CreateDateColumn()
  createdAt: Date; 

  @UpdateDateColumn()
  updatedAt: Date;
}