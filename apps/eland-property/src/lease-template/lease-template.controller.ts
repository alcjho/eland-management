import { Controller, Get, Put, Body, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { LeaseTemplateService } from './lease-template.service';
import { SaveLeaseTemplateDraftDto } from './dto/save-lease-template-draft.dto';

@Controller('lease-template')
@UseGuards(JwtAuthGuard)
export class LeaseTemplateController {
  constructor(private readonly leaseTemplateService: LeaseTemplateService) {}

  @Get()
  getWorkspace(@Req() request: any) {
    return this.leaseTemplateService.getWorkspace(request.user);
  }

  @Put('draft')
  saveDraft(
    @Req() request: any,
    @Body(new ValidationPipe({ whitelist: true, transform: true })) data: SaveLeaseTemplateDraftDto,
  ) {
    return this.leaseTemplateService.saveDraft(request.user, data);
  }

  @Put('publish')
  publishDraft(
    @Req() request: any,
    @Body(new ValidationPipe({ whitelist: true, transform: true })) data: SaveLeaseTemplateDraftDto,
  ) {
    return this.leaseTemplateService.publishDraft(request.user, data);
  }
}
