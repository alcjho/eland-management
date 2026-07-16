import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, Index, OneToMany, UpdateDateColumn } from 'typeorm';
import { Album } from '@eland-album/entities/album.entity';
import { ProtectedDocument } from '@eland-album/entities/protected-document.entity';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';

@Entity('resource_albums')
@Index(['ownerId', 'resourceId'])
@Index(['ownerId', 'albumId', 'resourceId'])
@Index(['ownerId', 'resourceId', 'resourceType'])
@Index(['ownerId', 'albumId'])
@Index(['albumId', 'resourceId', 'ownerId'], { unique: true })
export class ResourceAlbum {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    
    @Column({ type: 'uuid', nullable: false })
    userId: string;

    @Column({ type: 'uuid', nullable: false })
    ownerId: string;

    @Column({ type: 'uuid', nullable: false })
    albumId: string;

    @Column({ type: 'uuid', nullable: false })
    resourceId: string;

    @Column({ type: 'varchar', length: 50, nullable: false })
    resourceType: LeaseLabel

    @ManyToOne(() => Album, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'albumId' })
    album: Album;

    @OneToMany(() => ProtectedDocument, (doc) => doc.resourceAlbum, { cascade: true })
    documents: ProtectedDocument[];

    @CreateDateColumn()
    createdAt: Date;
    
    @UpdateDateColumn()
    updatedAt: Date;
}