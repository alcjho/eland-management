// feature.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, ManyToMany, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { Amenity } from './amenity.entity';

@Index('idx_feature_user_createdat', ['userId', 'createdAt'])
@Entity('features')
export class Feature {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({nullable: true})
  userId: string; // To track which user created the feature, if needed

  @Column({ unique: true })
  name: string; // e.g., "High-speed Internet", "Assigned Parking"

  @Column({ nullable: true })
  icon: string; // Helpful for frontend rendering

  @Column({ type: 'uuid', nullable: true })
  coverThumbnailId: string;

  @Column({ nullable: true })
  description: string; // Optional description for the feature

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  extra_cost: number; // Determines the order of features

  @Column({ default: true })
  active: boolean; // Indicates if the feature is currently active

  @ManyToMany(() => Amenity, (amenity) => amenity.features)
  amenities: Amenity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}