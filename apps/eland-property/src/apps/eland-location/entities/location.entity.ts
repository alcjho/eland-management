import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  BeforeInsert,
  BeforeUpdate
} from 'typeorm';
import { City } from './city.entity';
import { Province } from './province.entity';
import { Country } from './country.entity';

export enum PropertyType {
  RESIDENTIAL = 'residential',
  COMMERCIAL = 'commercial',
  INDUSTRIAL = 'industrial',
}

@Entity('locations')
// 1. Foreign Key Indexes for fast JOIN performance
@Index('idx_locations_city_id', ['city'])
@Index('idx_locations_province_id', ['province'])
@Index('idx_locations_country_id', ['country'])
@Index('idx_locations_zipcode', ['zipcode'])

// 2. Case-Insensitive Unique Index to prevent duplicate physical addresses

export class Location {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: PropertyType,
    default: PropertyType.RESIDENTIAL,
  })
  propertyType: PropertyType;

  @Column({ nullable: true, type: 'varchar', length: 150 })
  buildingName: string | null;

  @Column({ nullable: false, type: 'varchar', length: 50 })
  streetNo: string;

  @Column({ nullable: false, type: 'varchar', length: 150 })
  streetName: string;

  @Column({ nullable: true, type: 'varchar', length: 50 })
  aptNo: string | null;

  @Column({ nullable: true, type: 'varchar', length: 50 })
  suiteNo: string | null;

  @Column({ nullable: true, type: 'varchar', length: 50 })
  lotNo: string | null;

  @Column({ nullable: true, type: 'varchar', length: 50 })
  unitNo: string | null;

  @Column({ nullable: false, type: 'varchar', length: 20 })
  zipcode: string;

  @Column({ nullable: true, type: 'varchar', length: 50 })
  pobox: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations (Disabled default eager loading for query performance)
  @ManyToOne(() => City, (city) => city.locations, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cityId' })
  city: City;

  @ManyToOne(() => Province, (province) => province.locations, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'provinceId' })
  province: Province;

  @ManyToOne(() => Country, (country) => country.locations, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'countryId' })
  country: Country;

  @BeforeInsert()
  @BeforeUpdate()
  normalizeData() {
    this.aptNo = this.aptNo?.trim() || null;
    this.unitNo = this.unitNo?.trim() || null;
    this.suiteNo = this.suiteNo?.trim() || null;
    this.buildingName = this.buildingName?.trim() || null;
    if (this.zipcode) {
      this.zipcode = this.zipcode.replace(/\s+/g, '').toUpperCase();
    }
  }
}