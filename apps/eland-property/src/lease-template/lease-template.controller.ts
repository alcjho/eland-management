import { Controller, Get, Post, Put, Delete, Body, Param, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { JwtAuthGuard } from '@eland-property/guards/jwt.guard';
import { LeaseTemplateService } from './lease-template.service';
import { CreateLeaseTemplateDto } from './dto/create-lease-template.dto';
import { SaveLeaseTemplateDraftDto } from './dto/save-lease-template-draft.dto';

@Controller('lease-template')
@UseGuards(JwtAuthGuard)
export class LeaseTemplateController {
  constructor(private readonly leaseTemplateService: LeaseTemplateService) {}

  @Get()
  listTemplates(@Req() request: any) {
    return this.leaseTemplateService.listTemplates(request.user);
  }

  @Post()
  createTemplate(
    @Req() request: any,
    @Body(new ValidationPipe({ whitelist: true, transform: true })) data: CreateLeaseTemplateDto,
  ) {
    return this.leaseTemplateService.createTemplate(request.user, data);
  }

  @Get(':id')
  getWorkspace(@Req() request: any, @Param('id') id: string) {
    return this.leaseTemplateService.getWorkspace(request.user, id);
  }

  @Put(':id/draft')
  saveDraft(
    @Req() request: any,
    @Param('id') id: string,
    @Body(new ValidationPipe({ whitelist: true, transform: true })) data: SaveLeaseTemplateDraftDto,
  ) {
    return this.leaseTemplateService.saveDraft(request.user, id, data);
  }

  @Put(':id/publish')
  publishDraft(
    @Req() request: any,
    @Param('id') id: string,
    @Body(new ValidationPipe({ whitelist: true, transform: true })) data: SaveLeaseTemplateDraftDto,
  ) {
    return this.leaseTemplateService.publishDraft(request.user, id, data);
  }

  @Delete(':id')
  deleteTemplate(@Req() request: any, @Param('id') id: string) {
    return this.leaseTemplateService.deleteTemplate(request.user, id);
  }
}
