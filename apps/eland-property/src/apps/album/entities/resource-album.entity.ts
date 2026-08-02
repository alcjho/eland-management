import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, Index, OneToMany, UpdateDateColumn } from 'typeorm';
import { Album } from '@eland-album/entities/album.entity';
import { ProtectedDocument } from '@eland-album/entities/protected-document.entity';
import { LeaseLabel } from '@eland-property/types/leaseLabel.type';

@Entity('resource_albums')
@Index('IDX_resource_albums_owner_resource', ['ownerId', 'resourceId'])
@Index('IDX_resource_albums_owner_album_resource', ['ownerId', 'albumId', 'resourceId'])
@Index('IDX_resource_albums_owner_resource_type', ['ownerId', 'resourceId', 'resourceType'])
@Index('IDX_resource_albums_owner_album', ['ownerId', 'albumId'])
@Index('UQ_resource_albums_album_resource_owner', ['albumId', 'resourceId', 'ownerId'], { unique: true })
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