// amenity.entity.ts
import { Entity, Column, PrimaryColumn, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToMany, JoinTable, Index } from 'typeorm';
import { Property } from './property.entity';
import { LeaseLabel } from '../types/leaseLabel.type';
import { Feature } from './feature.entity';
import { LeaseType } from '../types/lease-type.type';

@Index('idx_amenity_user_createdat', ['userId', 'createdAt'])
@Index('idx_amenity_owner_createdat', ['ownerId', 'createdAt'])
@Entity('amenities')
export class Amenity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: false })
  userId: string;

  @Column({ type: 'uuid', nullable: false })
  ownerId: string;

  @ManyToOne(() => Property, (property) => property.amenities)
  property: Property;

  @Column({ type: 'uuid' })
  propertyId: string;

  @Column({ type: 'uuid', nullable: true })
  coverImageId: string;

  @Column({ type: 'uuid', nullable: true })
  coverThumbnailId: string;

  @Column()
  name: string;

  @ManyToMany(() => Feature, (feature) => feature.amenities)
  @JoinTable({ name: 'amenity_features' })
  features: Feature[];

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  price: number;

  @Column({ default: false })
  isPremium: boolean;

  @Column({type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'text', nullable: true })
  description: string;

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