import { AssetType } from '@eland-property/types/asset-type.type';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('preferences')
export class Preferences {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  ownerId: string;

  @Column({ type: 'enum', enum: AssetType, nullable: true })
  landingTab: AssetType;

  // simple-array is not supported by postgres, but it is supported by TypeORM. It will store the array as a string in the database, and TypeORM will handle the conversion to and from an array when reading and writing to the database.
  @Column('simple-array', { nullable: true })
  activeLandingTabs: AssetType[];


  @Column({ nullable: true })
  defaultCountry: string;

  @Column('simple-array', { nullable: true })
  targetCountries: string[];

  @Column({ nullable: true })
  currency: string;

  @Column('simple-array', { nullable: true })
  allowedCurrencies: string[];

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}