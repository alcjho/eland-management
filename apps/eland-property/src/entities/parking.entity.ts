// src/property/entities/parking.entity.ts
import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { Property } from './property.entity';
import { Lodge } from './lodge.entity';
import { LeaseLabel } from '../types/leaseLabel.type';
import { Location } from '../apps/eland-location/entities/location.entity';
import { Bedroom } from './bedroom.entity';
import { Room } from './room.entity';

export enum ParkingStatus {
    RESERVED = 'reserved',
    OCCUPIED = 'occupied',
    AVAILABLE = 'available'
}

export enum VehicleType {
    CAR = 'car',
    MOTORCYCLE = 'motorcycle',
    TRUCK = 'truck',
    ANY = 'any',
    OTHER = 'other'
}

export enum ChargeFrequencies {
    DAILY = 'daily',
    WEEKLY = 'weekly',
    HOURLY = 'hourly',
    MONTHLY = 'monthly'
}

@Index('idx_parking_user_createdat', ['userId', 'createdAt'])
@Index('idx_parking_owner_createdat', ['ownerId', 'createdAt'])
@Index('idx_parking_property_createdat', ['propertyId', 'createdAt'])
@Index('idx_parking_location_cityId', ['locationId'])
@Index('idx_parking_location_provinceId', ['locationId'])
@Index('idx_parking_location_countryId', ['locationId'])
@Entity('parkings')
export class Parking {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    userId: string;

    @Column({ type: 'uuid', nullable: false })
    ownerId: string;

    @Column({ type: 'uuid', nullable: false })
    propertyId: string;

    @ManyToOne(() => Property, (property) => property.parkings, { nullable: false, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'propertyId' })
    property: Property;

    @ManyToOne(() => Location, { nullable: true, eager: false })
    @JoinColumn({ name: 'locationId' })
    location: Location;

    @Column({ type: 'uuid', nullable: true })
    locationId: string;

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

    @ManyToOne(() => Lodge, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'lodgeId' })
    lodge: Lodge;

    @ManyToOne(() => Bedroom, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'bedroomId' })
    bedroom: Bedroom;

    // changed: parking now has the matching Room inverse collection
    @ManyToOne(() => Room, (room) => room.parkings, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'roomId' })
    room: Room;

    @Column({ type: 'uuid', nullable: true })
    lodgeId: string;

    @Column({ type: 'uuid', nullable: true })
    bedroomId: string;

    @Column({ type: 'uuid', nullable: true })
    roomId: string;

    @Column()
    slotNumber: string;

    @Column({ type: 'enum', enum: ParkingStatus, default: ParkingStatus.AVAILABLE })
    status: string;

    @Column({ type: 'enum', enum: VehicleType, default: VehicleType.ANY })
    vehicleType: string;

    @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
    charge: number;

    @Column({ type: 'enum', enum: ChargeFrequencies, default: ChargeFrequencies.HOURLY })
    chargeFrequency: string;

    @Column({ type: 'boolean', default: false })
    isAssigned: boolean;

    @Column({ type: 'boolean', default: true })
    isMainAsset: boolean;

    @Column({ type: 'enum', enum: LeaseLabel, default: LeaseLabel.PARKING })
    leaseLabel: string;

    @CreateDateColumn()
    createdAt: Date;
  
    @UpdateDateColumn()
    updatedAt: Date;
}