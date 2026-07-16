import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ProtectedDocument } from './protected-document.entity';

@Entity('document_categories')
export class DocumentCategory {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', nullable: false })
    userId: string; // The user or organization that owns this category[cite: 2]

    @Column({ type: 'varchar', nullable: false })
    ownerId: string; // The user or organization that owns this category[cite: 2]

    @Column({ type: 'varchar', nullable: false })
    name: string; // e.g., "Interior", "Receipts", "Legal"[cite: 2]

    @Column({ type: 'text', nullable: true })
    description: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}