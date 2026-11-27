// amenity.entity.ts
import { Entity, Column, PrimaryColumn, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToMany, JoinColumn, JoinTable, Index } from 'typeorm';
import { Property } from './property.entity';
import { Lodge } from './lodge.entity';
import { LeaseLabel } from '../types/leaseLabel.type';
import { Feature } from './feature.entity';
import { LeaseType } from '../types/lease-type.type';
import { Possession } from './possession.entity';
import { Room } from './room.entity';
import { Bedroom } from './bedroom.entity';

@Index('idx_amenity_user_createdat', ['userId', 'createdAt'])
@Index('idx_amenity_owner_createdat', ['ownerId', 'createdAt'])
@Index('idx_amenity_property_createdat', ['propertyId', 'createdAt'])
@Entity('amenities')
export class Amenity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: false })
  userId: string;

  @Column({ type: 'uuid', nullable: false })
  ownerId: string;

  @ManyToOne(() => Property, (property) => property.amenities, { nullable: false })
  @JoinColumn({ name: 'propertyId' })
  property: Property;

  @Column({ type: 'uuid' })
  propertyId: string;

  @ManyToOne(() => Lodge, (lodge) => lodge.amenities, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'lodgeId' })
  lodge: Lodge;

  @Column({ type: 'uuid', nullable: true })
  lodgeId: string;

  @Column({ type: 'uuid', nullable: true })
  coverImageId: string;

  @Column({ type: 'uuid', nullable: true })
  coverThumbnailId: string;

  @Column()
  name: string;

  @ManyToMany(() => Feature, (feature) => feature.amenities)
  @JoinTable({ name: 'amenity_features' })
  features: Feature[];

  @ManyToOne(() => Bedroom, (bedroom) => bedroom.amenities, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'bedroomId' })
  bedroom: Bedroom;

  @Column({ type: 'uuid', nullable: true })
  bedroomId: string;

  @ManyToOne(() => Room, (room) => room.amenities, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'roomId' })
  room: Room;

  @Column({ type: 'uuid', nullable: true })
  roomId: string;

  @OneToMany(() => Possession, (possession) => possession.amenity, { cascade: true })
  possessions: Possession[];

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  price: number;

  @Column({ default: false })
  isPremium: boolean;

  @Column({type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'boolean', default: false })
  isAssigned: boolean;

  @Column({ default: true   })
  isMainAsset: boolean;

  @Column({ type: 'enum', enum: LeaseLabel, default: LeaseLabel.AMENITY })
  leaseLabel: string;

  @Column({ type: 'enum', enum: LeaseType, default: LeaseType.MONTHLY })
  leaseType: LeaseType;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}