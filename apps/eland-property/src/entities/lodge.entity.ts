// lodge.entity.ts
import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn, OneToMany, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, In } from 'typeorm';
import { Property } from './property.entity';
import { Room } from './room.entity';
import { Bedroom } from './bedroom.entity';
import { Album } from '@eland-album/entities/album.entity';
import { CurrencyType } from '../types/currency.type';
import { LeaseLabel } from '../types/leaseLabel.type';
import { Location } from '../apps/eland-location/entities/location.entity';
import { Parking } from './parking.entity';
import { Amenity } from './amenity.entity';
import { LeaseType } from '../types/lease-type.type';
import { ResourceAlbum } from '@eland-property/apps/album/entities/resource-album.entity';
import { Possession } from './possession.entity';


@Index('idx_lodge_user_createdat', ['userId', 'createdAt'])
@Index('idx_lodge_owner_createdat', ['ownerId', 'createdAt'])
@Index('idx_lodge_property_createdat', ['propertyId', 'createdAt'])
@Index('idx_lodge_location_cityId', ['locationId'])
@Index('idx_lodge_location_provinceId', ['locationId'])
@Index('idx_lodge_location_countryId', ['locationId'])
@Entity('lodges')
export class Lodge {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid', nullable: false })
    userId: string;

    @Column({ type: 'uuid', nullable: false })
    ownerId: string;

    @ManyToOne(() => Property, (property) => property.lodges, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'propertyId' })
    property: Property;

    @Column({ type: 'uuid', nullable: false })
    propertyId: string;

    @ManyToOne(() => Location, { nullable: true, eager: false })
    @JoinColumn({ name: 'locationId' })
    location: Location;

    @Column({ type: 'uuid', nullable: true })
    locationId: string;

    @Column({ type: 'enum', enum: ['unit', 'override', 'main'], nullable: true })
    addressSetup: String;

    @Column({ type: 'varchar', nullable: true })
    unitNo: string;

    @Column({ type: 'varchar', nullable: true })
    overrideZipCode: string;

    @Column({ type: 'uuid', nullable: true })
    coverImageId: string;

    @Column({ type: 'uuid', nullable: true })
    coverThumbnailId: string;

   // --- REFACTORED RELATION MATRIX START ---
    // Instead of directly loading albums, we load the junction entities
    @OneToMany(() => ResourceAlbum, (resourceAlbum) => resourceAlbum.resourceId)
    resourceAlbums: ResourceAlbum[];
    // --- REFACTORED RELATION MATRIX END ---

    @OneToMany(() => Bedroom, (bedroom) => bedroom.lodge)
    bedrooms: Bedroom[];

    @OneToMany(() => Room, (room) => room.lodge)
    rooms: Room[];

    @OneToMany(() => Parking, (parking) => parking.lodge)
    parkings: Parking[];

    @OneToMany(() => Amenity, (amenity) => amenity.lodge)
    amenities: Amenity[];

    @OneToMany(() => Possession, (possession) => possession.lodge)
    possessions: Possession[];

    @Column()
    size: string;

    @Column({ name: 'lodgeNumber' })
    lodgeNumber: string;

    @Column({ name: 'floorNumber' })
    floorNumber: string;

    @Column({ name: 'currency', type: 'enum', enum: CurrencyType, default: CurrencyType.CAD })
    currency: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    price: number;

    @Column({ type: 'boolean', default: false })
    isAssigned: boolean;

    @Column({ type: 'boolean', default: false })
    isMainAsset: boolean;

    @Column({ type: 'enum', enum: LeaseLabel, default: LeaseLabel.LODGE })
    leaseLabel: string;
      
    @Column({ type: 'enum', enum: LeaseType })
    leaseType: LeaseType;

    @Column({ default: 'available' })
    status: string;

    @CreateDateColumn()
    createdAt: Date;
  
    @UpdateDateColumn()
    updatedAt: Date;
}