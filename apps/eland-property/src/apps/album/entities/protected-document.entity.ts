import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Album } from './album.entity';
import { DocumentCategory } from './document-category.entity';
import { ResourceAlbum } from './resource-album.entity';

@Entity('protected_documents')
@Index(['resourceAlbum']) 
export class ProtectedDocument {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid', nullable: false })
    userId: string;

    @Column({ type: 'uuid', nullable: false })
    ownerId: string;

    @Column({ type: 'varchar', nullable: true })
    originalName: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    // This is the path/UUID returned by your File Microservice or S3
    @Column({ type: 'varchar', nullable: false, unique: true })
    storageKey: string;

    @Column({ type: 'varchar', nullable: true })
    mimeType: string;

    @Column({ type: 'uuid', nullable: true})
    resourceAlbumId: string

    // Linking to the resourceAlbum
    @ManyToOne(() => ResourceAlbum, (resourceAlbum) => resourceAlbum.documents, { onDelete: 'CASCADE', nullable: true })
    @JoinColumn({name: 'resourceAlbumId'})
    resourceAlbum: ResourceAlbum;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}