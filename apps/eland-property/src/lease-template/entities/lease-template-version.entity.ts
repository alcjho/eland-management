import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { LeaseTemplate } from './lease-template.entity';

@Entity('lease_template_versions')
@Index('IDX_lease_template_versions_ownerId', ['ownerId'])
@Unique('UQ_lease_template_versions_template_version', ['templateId', 'versionNumber'])
export class LeaseTemplateVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => LeaseTemplate, (template) => template.versions, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'templateId' })
  template: LeaseTemplate;

  @Column({ type: 'uuid' })
  templateId: string;

  @Column({ type: 'uuid' })
  ownerId: string;

  @Column({ type: 'uuid', nullable: true })
  publishedByUserId: string | null;

  @Column({ type: 'int' })
  versionNumber: number;

  @Column({ type: 'int', default: 1 })
  schemaVersion: number;

  @Column({ type: 'varchar', length: 120, default: '' })
  name: string;

  @Column({ type: 'varchar', length: 120, default: '' })
  jurisdiction: string;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  sections: unknown[];

  @Column({ type: 'timestamp', default: () => 'now()' })
  publishedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
