import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LeaseTemplate } from './lease-template.entity';

@Entity('lease_template_drafts')
@Index('IDX_lease_template_drafts_ownerId', ['ownerId'])
export class LeaseTemplateDraft {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => LeaseTemplate, (template) => template.draft, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'templateId' })
  template: LeaseTemplate;

  @Column({ type: 'uuid', unique: true })
  templateId: string;

  @Column({ type: 'uuid' })
  ownerId: string;

  @Column({ type: 'uuid', nullable: true })
  userId: string | null;

  @Column({ type: 'int', default: 1 })
  schemaVersion: number;

  @Column({ type: 'varchar', length: 120, default: '' })
  name: string;

  @Column({ type: 'varchar', length: 120, default: '' })
  jurisdiction: string;

  @Column({ type: 'int', nullable: true })
  baseVersion: number | null;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  sections: unknown[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
