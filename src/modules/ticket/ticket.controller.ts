import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { TicketService } from './ticket.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { CreateChatMessageDto } from './dto/create-chat.dto';
import { ExtractUserId } from '../../common/decorators/extract-userid';
import { TicketStatus } from '../../common/enums/ticket.enum';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto';
import { ReassignTicketDto } from './dto/reassign-ticket.dto';
import { TicketFilterDto } from './dto/ticket-filter.dto';
import { TicketStatsFilterDto } from './dto/ticket-stats-filter.dto';

@Controller({
  path: 'tickets',
  version: '1',
})
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Post()
  async createTicket(
    @ExtractUserId() userId: string,
    @Body() createTicketDto: CreateTicketDto,
  ) {
    return this.ticketService.createTicket(userId, createTicketDto);
  }

  @Get('assigned')
  async getAssignedTickets(
    @ExtractUserId() userId: string,
    @Query('status') status?: TicketStatus,
  ) {
    return this.ticketService.getAssignedTickets(userId, status);
  }

  @Get('me')
  async getTickets(
    @ExtractUserId() userId: string,
    @Query('status') status?: TicketStatus,
    @Query('type') type?: string,
    @Query('service') service?: string,
  ) {
    return this.ticketService.getTickets(userId, { status, type, service });
  }

  @Post('chat')
  async addChatMessage(
    @ExtractUserId() userId: string,
    @Body() createChatDto: CreateChatMessageDto,
  ) {
    return this.ticketService.addChatMessage(userId, createChatDto);
  }

  @Get('stats')
  async getTicketStats(@Query() query: TicketStatsFilterDto) {
    return this.ticketService.getTicketStats(query);
  }

  @Get(':ticketId')
  async getTicketById(
    @Param('ticketId') ticketId: string,
    @ExtractUserId() userId: string,
  ) {
    return this.ticketService.getTicketById(ticketId, userId);
  }

  @Get(':ticketId/chats')
  async getTicketChats(
    @Param('ticketId') ticketId: string,
    @ExtractUserId() userId: string,
  ) {
    return this.ticketService.getTicketChats(ticketId, userId);
  }

  @Patch(':ticketId/status')
  async updateStatus(
    @Param('ticketId') ticketId: string,
    @Body() updateStatusDto: UpdateTicketStatusDto,
    @ExtractUserId() userId: string,
  ) {
    return this.ticketService.updateTicketStatus(
      ticketId,
      updateStatusDto.status,
      updateStatusDto.remarks,
      userId,
    );
  }

  // @Patch(':ticketId/assign')
  // async reassignTicket(
  //   @Param('ticketId') ticketId: string,
  //   @Body('assigneeId') assigneeId: string,
  //   @ExtractUserId() userId: string,
  // ) {
  //   return this.ticketService.reassignTicket(ticketId, assigneeId, userId);
  // }

  @Get(':ticketId/logs')
  async getTicketLogs(
    @Param('ticketId') ticketId: string,
    @ExtractUserId() userId: string,
  ) {
    return this.ticketService.getTicketLogs(ticketId, userId);
  }

  @Get()
  async getAllTickets(
    @Query() filterDto: TicketFilterDto,
    @ExtractUserId() userId: string,
  ) {
    return this.ticketService.getAllTickets(filterDto, userId);
  }

  @Patch(':ticketId/reassign')
  async reassignTicket(
    @Param('ticketId') ticketId: string,
    @Body() reassignDto: ReassignTicketDto,
    @ExtractUserId() userId: string,
  ) {
    return this.ticketService.reassignTicket(
      ticketId,
      reassignDto.newAssigneeId,
      reassignDto.remarks,
      userId,
    );
  }
}
