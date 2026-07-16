import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { IsNotEmpty, IsOptional } from 'class-validator';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';

@Entity('albums')
export class Album {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @IsNotEmpty()
  userId: string;
  
  @Column()
  @IsNotEmpty()
  ownerId: string;

  @Column({ type: "varchar"}) // e.g., 'lodge' or 'property'
  resourceType: LeaseLabel;

  @Column()
  @IsNotEmpty()
  album_name: string;

  @Column({ default: false })
  @IsOptional()
  enabled: boolean

  @Column({ type: 'text', nullable: true })
  album_description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}