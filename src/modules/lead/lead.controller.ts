import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { LeadService } from './lead.service';
import { UploadLeadDocsDto } from './dto/upload-lead-docs.dto';
import { UpdateLeadStatusDto } from './dto/update-lead-status.dto';
import { ReassignLeadDto } from './dto/reassign-lead.dto';
import { CreateLeadDto } from './dto/create-lead.dto';
import { LeadFilterDto } from './dto/lead-filter.dto';
import { ExtractUserId } from 'src/common/decorators/extract-userid';
import { VerifyDocumentDto } from './dto/verify-document.dto';
import { CreateLeadChatDto } from './dto/create-lead-chat.dto';
import { GetMyLeadDto } from './dto/get-my-lead';
import {LeadType} from './enums/index';

@Controller({
  version: '1',
  path: 'leads',
})
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  // Create new lead after plan purchase
  @Post()
  createLead(
    @ExtractUserId() userId: string,
    @Body() createLeadDto: CreateLeadDto,
  ) {
    return this.leadService.createLead(createLeadDto, userId);
  }

  // Upload documents for lead
  @Post(':id/documents')
  uploadDocuments(
    @Param('id') leadId: string,
    @Body() uploadDocsDto: UploadLeadDocsDto,
  ) {
    return this.leadService.uploadDocuments(leadId, uploadDocsDto);
  }

  @Patch('documents/:documentId/verify')
  verifyDocument(
    @Param('documentId') documentId: string,
    @Body() verifyDocumentDto: VerifyDocumentDto,
    @ExtractUserId() userId: string,
  ) {
    return this.leadService.verifyDocument(
      documentId,
      verifyDocumentDto,
      userId,
    );
  }

  @Post(':id/chat')
  async addChatMessage(
    @Param('id') leadId: string,
    @ExtractUserId() userId: string,
    @Body() createChatDto: CreateLeadChatDto,
  ) {
    return this.leadService.addChatMessage(leadId, userId, createChatDto);
  }

  @Get('analytics/counts')
  getLeadAnalytics(@Query('leadType') leadType :LeadType) {
    return this.leadService.getLeadAnalytics(leadType);
  }

  @Get(':id/chats')
  async getLeadChats(@Param('id') leadId: string) {
    return this.leadService.getLeadChats(leadId);
  }

  // Get timeline for lead
  @Get(':id/timeline')
  getLeadTimeline(@Param('id') leadId: string) {
    return this.leadService.getLeadTimeline(leadId);
  }

  // Update lead status
  @Patch(':id/status')
  updateLeadStatus(
    @Param('id') leadId: string,
    @Body() updateStatusDto: UpdateLeadStatusDto,
  ) {
    return this.leadService.updateLeadStatus(leadId, updateStatusDto);
  }

  // Reassign lead
  @Patch(':id/assign')
  reassignLead(
    @Param('id') leadId: string,
    @Body() reassignDto: ReassignLeadDto,
  ) {
    return this.leadService.reassignLead(leadId, reassignDto);
  }

  @Get('me')
  getMyLeads(@ExtractUserId() userId: string, @Query() userType: GetMyLeadDto) {
    return this.leadService.getMyLeads(userId, userType);
  }

  // Get lead details by ID
  @Get(':id')
  getLeadById(@Param('id') id: string) {
    return this.leadService.getLeadById(id);
  }

  // Get all leads with filters
  @Get()
  getLeads(@Query() filters: LeadFilterDto) {
    return this.leadService.getLeads(filters);
  }
}
