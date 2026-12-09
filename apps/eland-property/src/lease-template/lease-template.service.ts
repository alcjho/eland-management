import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeaseTemplate } from './entities/lease-template.entity';
import { LeaseTemplateDraft } from './entities/lease-template-draft.entity';
import { LeaseTemplateVersion } from './entities/lease-template-version.entity';
import { SaveLeaseTemplateDraftDto } from './dto/save-lease-template-draft.dto';

interface TemplateContext {
  id?: string;
  ownerId?: string;
}

@Injectable()
export class LeaseTemplateService {
  constructor(
    @InjectRepository(LeaseTemplate)
    private readonly templateRepo: Repository<LeaseTemplate>,
    @InjectRepository(LeaseTemplateDraft)
    private readonly draftRepo: Repository<LeaseTemplateDraft>,
    @InjectRepository(LeaseTemplateVersion)
    private readonly versionRepo: Repository<LeaseTemplateVersion>,
  ) {}

  async getWorkspace(context: TemplateContext) {
    const { userId, ownerId } = this.requireContext(context);
    const template = await this.getOrCreateTemplate(ownerId, userId);
    const draft = await this.draftRepo.findOne({ where: { templateId: template.id } });
    const versions = await this.versionRepo.find({
      where: { templateId: template.id },
      order: { versionNumber: 'ASC' },
    });

    return this.toWorkspace(template, draft, versions);
  }

  async saveDraft(context: TemplateContext, payload: SaveLeaseTemplateDraftDto) {
    const { userId, ownerId } = this.requireContext(context);
    if (!payload || !Array.isArray(payload.sections)) {
      throw new BadRequestException('Draft sections must be an array');
    }

    const template = await this.getOrCreateTemplate(ownerId, userId);
    template.name = payload.name ?? '';
    template.jurisdiction = payload.jurisdiction ?? '';
    await this.templateRepo.save(template);

    let draft = await this.draftRepo.findOne({ where: { templateId: template.id } });
    if (!draft) {
      draft = this.draftRepo.create({ templateId: template.id, ownerId });
    }

    draft.ownerId = ownerId;
    draft.userId = userId;
    draft.schemaVersion = payload.schemaVersion ?? 1;
    draft.name = payload.name ?? '';
    draft.jurisdiction = payload.jurisdiction ?? '';
    draft.baseVersion = payload.baseVersion ?? null;
    draft.sections = payload.sections;
    const savedDraft = await this.draftRepo.save(draft);

    const versions = await this.versionRepo.find({
      where: { templateId: template.id },
      order: { versionNumber: 'ASC' },
    });

    return this.toWorkspace(template, savedDraft, versions);
  }

  async publishDraft(context: TemplateContext, payload: SaveLeaseTemplateDraftDto) {
    const { userId, ownerId } = this.requireContext(context);
    if (!payload || !Array.isArray(payload.sections)) {
      throw new BadRequestException('Draft sections must be an array');
    }

    return this.templateRepo.manager.transaction(async (manager) => {
      const templateRepo = manager.getRepository(LeaseTemplate);
      const draftRepo = manager.getRepository(LeaseTemplateDraft);
      const versionRepo = manager.getRepository(LeaseTemplateVersion);

      let template = await templateRepo.findOne({
        where: { ownerId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!template) {
        template = templateRepo.create({
          ownerId,
          createdByUserId: userId,
          name: '',
          jurisdiction: '',
        });
        template = await templateRepo.save(template);
      }

      template.name = payload.name ?? '';
      template.jurisdiction = payload.jurisdiction ?? '';
      await templateRepo.save(template);

      let draft = await draftRepo.findOne({ where: { templateId: template.id } });
      if (!draft) {
        draft = draftRepo.create({ templateId: template.id, ownerId });
      }
      draft.ownerId = ownerId;
      draft.userId = userId;
      draft.schemaVersion = payload.schemaVersion ?? 1;
      draft.name = payload.name ?? '';
      draft.jurisdiction = payload.jurisdiction ?? '';
      draft.baseVersion = payload.baseVersion ?? null;
      draft.sections = payload.sections;
      await draftRepo.save(draft);

      const latest = await versionRepo.findOne({
        where: { templateId: template.id },
        order: { versionNumber: 'DESC' },
      });
      const version = versionRepo.create({
        templateId: template.id,
        ownerId,
        publishedByUserId: userId,
        versionNumber: (latest?.versionNumber ?? 0) + 1,
        schemaVersion: payload.schemaVersion ?? 1,
        name: payload.name ?? '',
        jurisdiction: payload.jurisdiction ?? '',
        sections: payload.sections,
        publishedAt: new Date(),
      });
      await versionRepo.save(version);

      await draftRepo.remove(draft);

      const versions = await versionRepo.find({
        where: { templateId: template.id },
        order: { versionNumber: 'ASC' },
      });

      return this.toWorkspace(template, null, versions);
    });
  }

  private requireContext(context: TemplateContext): { userId: string; ownerId: string } {
    const userId = context?.id;
    const ownerId = context?.ownerId;
    if (!userId || !ownerId) {
      throw new BadRequestException('Authenticated user context is required');
    }
    return { userId, ownerId };
  }

  private async getOrCreateTemplate(ownerId: string, userId: string): Promise<LeaseTemplate> {
    let template = await this.templateRepo.findOne({ where: { ownerId } });
    if (!template) {
      template = this.templateRepo.create({
        ownerId,
        createdByUserId: userId,
        name: '',
        jurisdiction: '',
      });
      template = await this.templateRepo.save(template);
    }
    return template;
  }

  private toWorkspace(
    template: LeaseTemplate,
    draft: LeaseTemplateDraft | null,
    versions: LeaseTemplateVersion[],
  ) {
    return {
      templateId: template.id,
      draft: draft
        ? {
            schemaVersion: draft.schemaVersion,
            templateId: template.id,
            name: draft.name,
            jurisdiction: draft.jurisdiction,
            baseVersion: draft.baseVersion,
            sections: draft.sections,
          }
        : null,
      publishedVersions: versions.map((version) => ({
        schemaVersion: version.schemaVersion,
        versionId: version.id,
        templateId: template.id,
        version: version.versionNumber,
        name: version.name,
        jurisdiction: version.jurisdiction,
        publishedAt: version.publishedAt,
        sections: version.sections,
      })),
    };
  }
}
