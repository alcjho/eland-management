import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaseTemplate } from './entities/lease-template.entity';
import { LeaseTemplateDraft } from './entities/lease-template-draft.entity';
import { LeaseTemplateVersion } from './entities/lease-template-version.entity';
import { LeaseTemplateController } from './lease-template.controller';
import { LeaseTemplateService } from './lease-template.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      LeaseTemplate,
      LeaseTemplateDraft,
      LeaseTemplateVersion,
    ]),
  ],
  controllers: [LeaseTemplateController],
  providers: [LeaseTemplateService],
  exports: [LeaseTemplateService],
})
export class LeaseTemplateModule {}
