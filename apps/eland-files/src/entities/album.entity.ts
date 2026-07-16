import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ProtectedDocument } from './protected-document.entity';

export enum AlbumCategory {
  INTERIOR = 'interior',
  EXTERIOR = 'exterior',
  FLOOR_PLAN = 'floor plan',
  OTHER = 'other'
}

@Entity('albums')
export class Album {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column() // e.g., Lodge ID or Property ID
  resourceId: string;

  @Column() // e.g., 'lodge' or 'property'
  resourceType: string;

  @Column()
  album_name: string;

  @Column({ type: 'enum', enum: AlbumCategory, default: AlbumCategory.OTHER })
  album_category: AlbumCategory;

  @OneToMany(() => ProtectedDocument, (doc) => doc.album, { cascade: true })
  documents: ProtectedDocument[];

  @CreateDateColumn()
  createdAt: Date;
}