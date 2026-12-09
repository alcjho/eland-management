import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { LeaseTemplate } from './entities/lease-template.entity';
import { LeaseTemplateDraft } from './entities/lease-template-draft.entity';
import { LeaseTemplateVersion } from './entities/lease-template-version.entity';
import { CreateLeaseTemplateDto } from './dto/create-lease-template.dto';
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

  async listTemplates(context: TemplateContext) {
    const { ownerId } = this.requireContext(context);
    const templates = await this.templateRepo.find({
      where: { ownerId },
      order: { updatedAt: 'DESC', createdAt: 'DESC' },
    });
    if (templates.length === 0) {
      return [];
    }

    const templateIds = templates.map((template) => template.id);
    const drafts = await this.draftRepo.find({ where: { templateId: In(templateIds) } });
    const versions = await this.versionRepo.find({
      where: { templateId: In(templateIds) },
      order: { versionNumber: 'ASC' },
    });

    const draftTemplateIds = new Set(drafts.map((draft) => draft.templateId));
    const versionsByTemplate = new Map<string, LeaseTemplateVersion[]>();
    for (const version of versions) {
      const list = versionsByTemplate.get(version.templateId) ?? [];
      list.push(version);
      versionsByTemplate.set(version.templateId, list);
    }

    return templates.map((template) => {
      const templateVersions = versionsByTemplate.get(template.id) ?? [];
      return {
        templateId: template.id,
        name: template.name,
        jurisdiction: template.jurisdiction,
        hasDraft: draftTemplateIds.has(template.id),
        publishedVersionCount: templateVersions.length,
        latestVersion: templateVersions.length
          ? templateVersions[templateVersions.length - 1].versionNumber
          : null,
        updatedAt: template.updatedAt,
      };
    });
  }

  async createTemplate(context: TemplateContext, payload: CreateLeaseTemplateDto) {
    const { userId, ownerId } = this.requireContext(context);
    const template = await this.templateRepo.save(
      this.templateRepo.create({
        ownerId,
        createdByUserId: userId,
        name: payload?.name ?? '',
        jurisdiction: payload?.jurisdiction ?? '',
      }),
    );
    const draft = await this.draftRepo.save(
      this.draftRepo.create({
        templateId: template.id,
        ownerId,
        userId,
        schemaVersion: 1,
        name: template.name,
        jurisdiction: template.jurisdiction,
        baseVersion: null,
        sections: [],
      }),
    );
    return this.toWorkspace(template, draft, []);
  }

  async getWorkspace(context: TemplateContext, templateId: string) {
    const { ownerId } = this.requireContext(context);
    const template = await this.getTemplateOrThrow(ownerId, templateId);
    const draft = await this.draftRepo.findOne({ where: { templateId: template.id } });
    const versions = await this.getVersions(template.id);
    return this.toWorkspace(template, draft, versions);
  }

  async saveDraft(context: TemplateContext, templateId: string, payload: SaveLeaseTemplateDraftDto) {
    const { userId, ownerId } = this.requireContext(context);
    if (!payload || !Array.isArray(payload.sections)) {
      throw new BadRequestException('Draft sections must be an array');
    }

    const template = await this.getTemplateOrThrow(ownerId, templateId);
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

    const versions = await this.getVersions(template.id);
    return this.toWorkspace(template, savedDraft, versions);
  }

  async publishDraft(context: TemplateContext, templateId: string, payload: SaveLeaseTemplateDraftDto) {
    const { userId, ownerId } = this.requireContext(context);
    if (!payload || !Array.isArray(payload.sections)) {
      throw new BadRequestException('Draft sections must be an array');
    }

    return this.templateRepo.manager.transaction(async (manager) => {
      const templateRepo = manager.getRepository(LeaseTemplate);
      const draftRepo = manager.getRepository(LeaseTemplateDraft);
      const versionRepo = manager.getRepository(LeaseTemplateVersion);

      const template = await templateRepo.findOne({
        where: { id: templateId, ownerId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!template) {
        throw new NotFoundException('Lease template not found');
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

  async deleteTemplate(context: TemplateContext, templateId: string) {
    const { ownerId } = this.requireContext(context);
    const template = await this.getTemplateOrThrow(ownerId, templateId);
    await this.templateRepo.remove(template);
    return { success: true };
  }

  private requireContext(context: TemplateContext): { userId: string; ownerId: string } {
    const userId = context?.id;
    const ownerId = context?.ownerId;
    if (!userId || !ownerId) {
      throw new BadRequestException('Authenticated user context is required');
    }
    return { userId, ownerId };
  }

  private async getTemplateOrThrow(ownerId: string, templateId: string): Promise<LeaseTemplate> {
    if (!templateId) {
      throw new BadRequestException('Lease template id is required');
    }
    const template = await this.templateRepo.findOne({ where: { id: templateId, ownerId } });
    if (!template) {
      throw new NotFoundException('Lease template not found');
    }
    return template;
  }

  private getVersions(templateId: string): Promise<LeaseTemplateVersion[]> {
    return this.versionRepo.find({
      where: { templateId },
      order: { versionNumber: 'ASC' },
    });
  }

  private toWorkspace(
    template: LeaseTemplate,
    draft: LeaseTemplateDraft | null,
    versions: LeaseTemplateVersion[],
  ) {
    return {
      templateId: template.id,
      name: template.name,
      jurisdiction: template.jurisdiction,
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
