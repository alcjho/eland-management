import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Album } from './album.entity';
import { DocumentCategory } from './document-category.entity';

@Entity('protected_documents')
@Index(['album']) // Crucial for getAlbumMetadata()
@Index(['category']) // Crucial for category-based filtering and cleanup
@Index(['ownerId']) // Efficient for user-specific file lookups
export class ProtectedDocument {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid', nullable: false })
    ownerId: string;

    @Column({ type: 'uuid', nullable: true})
    documentCategoryId: string;

    @ManyToOne(() => DocumentCategory, (category) => category.documents, { 
    onDelete: 'CASCADE', // This is the key for database-level cleanup[cite: 3]
    nullable: true 
    })

    @JoinColumn({ name: 'documentCategoryId' })
    category: DocumentCategory;

    @Column({ type: 'varchar', nullable: false })
    path: string;

    @Column({ type: 'varchar', nullable: false })
    filename: string;

    @Column({ type: 'text', nullable: true})
    description: string;

    @Column({ type: 'varchar', nullable: false })
    originalName: string;

    @Column({ type: 'varchar', nullable: true })
    mimeType: string;

    @Column({ type: 'text', nullable: true }) // Changed from base64 string to text for large data
    base64: string;

    // The relationship back to the album
    @ManyToOne(() => Album, (album) => album.documents, { onDelete: 'CASCADE' })
    album: Album;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}