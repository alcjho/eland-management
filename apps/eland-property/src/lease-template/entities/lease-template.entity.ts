import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LeaseTemplateDraft } from './lease-template-draft.entity';
import { LeaseTemplateVersion } from './lease-template-version.entity';

@Entity('lease_templates')
@Index('IDX_lease_templates_ownerId', ['ownerId'])
export class LeaseTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', unique: true })
  ownerId: string;

  @Column({ type: 'uuid', nullable: true })
  createdByUserId: string | null;

  @Column({ type: 'varchar', length: 120, default: '' })
  name: string;

  @Column({ type: 'varchar', length: 120, default: '' })
  jurisdiction: string;

  @OneToOne(() => LeaseTemplateDraft, (draft) => draft.template, {
    nullable: true,
  })
  draft: LeaseTemplateDraft | null;

  @OneToMany(() => LeaseTemplateVersion, (version) => version.template)
  versions: LeaseTemplateVersion[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
