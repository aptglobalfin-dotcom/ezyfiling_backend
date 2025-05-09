import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Lead } from '../lead/schemas/lead.schema';
import { LeadChat } from '../lead/schemas/lead-chat.schema';
import { Ticket } from '../ticket/schemas/ticket.schema';
import { ChatMessage } from '../ticket/schemas/chat-message.schema';
import { getSuccessResponse } from '../../utils/response/success.response';
import { HttpResponseMessage } from '../../common/enums/http-response-message';

@Injectable()
export class NotificationService {
  constructor(
    @InjectModel(Lead.name) private leadModel: Model<Lead>,
    @InjectModel(LeadChat.name) private leadChatModel: Model<LeadChat>,
    @InjectModel(Ticket.name) private ticketModel: Model<Ticket>,
    @InjectModel(ChatMessage.name) private chatMessageModel: Model<ChatMessage>,
  ) {}

  async getUnseenMessages(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    
    // Step 1: Find all leads associated with this user
    const userLeads = await this.leadModel.find({
      $or: [
        { createdBy: userObjectId },
        { assignedTo: userObjectId }
      ]
    }).select('_id leadNo plan').populate({
      path: 'plan',
      select: 'name',
      populate: {
        path: 'service',
        select: 'name'
      }
    });
    // console.log(userLeads,"<<userleads");
    // Step 2: Find all tickets associated with this user
    const userTickets = await this.ticketModel.find({
      $or: [
        { createdBy: userObjectId },
        { assignedTo: userObjectId }
      ]
    }).select('_id ticketNo title').populate('service', 'name');
    
    // console.log(userTickets,"<<userTickets");
    // Step 3: Get all unseen lead chat messages
    const unseenLeadMessages = await this.leadChatModel.find({
      leadId: { $in: userLeads.map(lead => lead._id) },
      isSeen: false,
      senderId: { $ne: userObjectId }
    }).populate({
      path: 'senderId',
      select: 'name email fullName',
    }).populate({
      path: 'leadId',
      select: 'leadNo plan',
      populate: {
        path: 'plan',
        select: 'name',
        populate: {
          path: 'service',
          select: 'name'
        }
      }
    }).sort({ createdAt: -1 });
    // console.log(unseenLeadMessages,"<<unseenLeadMessages");
    
    // Step 4: Get all unseen ticket chat messages
    const unseenTicketMessages = await this.chatMessageModel.find({
      ticketId: { $in: userTickets.map(ticket => ticket._id) },
      isSeen: false,
      senderId: { $ne: userObjectId }
    }).populate({
      path: 'senderId',
      select: 'name email fullName',
    }).populate({
      path: 'ticketId',
      select: 'ticketNo title service',
      populate: {
        path: 'service',
        select: 'name'
      }
    }).sort({ createdAt: -1 });
    // console.log(unseenTicketMessages,"<<unseenTicketMessages");
    // Step 5: Format the lead messages
    const formattedLeadMessages = unseenLeadMessages.map(msg => {
      // Use type assertion and optional chaining to safely access properties
      const populatedLeadId = msg.leadId as any;
      const populatedSenderId = msg.senderId as any;
      const msgDoc = msg as any; // Cast to any to access createdAt
      
      return {
        id: msg._id,
        type: 'lead',
        leadId: populatedLeadId?._id,
        leadNo: populatedLeadId?.leadNo || 'Unknown',
        message: msg.message || '',
        senderName: populatedSenderId?.name || populatedSenderId?.fullName || 'Unknown User',
        senderEmail: populatedSenderId?.email || '',
        senderType: msg.senderType,
        service: populatedLeadId?.plan?.service?.name || 'Unknown Service',
        planName: populatedLeadId?.plan?.name || 'Unknown Plan',
        createdAt: msgDoc.createdAt || new Date() // Use the casted document to access createdAt
      };
    });
    // console.log(formattedLeadMessages,"<<formattedLeadMessages");
    
    // Step 6: Format the ticket messages
    const formattedTicketMessages = unseenTicketMessages.map(msg => {
      // Use type assertion and optional chaining to safely access properties
      const populatedTicketId = msg.ticketId as any;
      const populatedSenderId = msg.senderId as any;
      const msgDoc = msg as any; // Cast to any to access createdAt
      
      return {
        id: msg._id,
        type: 'ticket',
        ticketId: populatedTicketId?._id,
        ticketNo: populatedTicketId?.ticketNo || 'Unknown',
        ticketTitle: populatedTicketId?.title || 'Unknown Title',
        message: msg.message || '',
        senderName: populatedSenderId?.name || populatedSenderId?.fullName || 'Unknown User',
        senderEmail: populatedSenderId?.email || '',
        senderType: msg.senderType,
        service: populatedTicketId?.service?.name || 'Unknown Service',
        createdAt: msgDoc.createdAt || new Date() // Use the casted document to access createdAt
      };
    });
    // console.log(formattedTicketMessages,"<<formattedTicketMessages");
    
    // Step 7: Combine and sort all messages by creation date
    const allMessages = [
      ...formattedLeadMessages,
      ...formattedTicketMessages
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    // console.log(allMessages,"<<allMessages");
    // Step 8: Return the formatted response
    return getSuccessResponse({
      totalCount: allMessages.length,
      leadMessagesCount: formattedLeadMessages.length,
      ticketMessagesCount: formattedTicketMessages.length,
      messages: allMessages
    }, HttpResponseMessage.OK);
  }

  // Add this method to the NotificationService class

async markAllMessagesSeen(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    
    // Step 1: Find all leads associated with this user
    const userLeads = await this.leadModel.find({
      $or: [
        { createdBy: userObjectId },
        { assignedTo: userObjectId }
      ]
    }).select('_id');
    
    // Step 2: Find all tickets associated with this user
    const userTickets = await this.ticketModel.find({
      $or: [
        { createdBy: userObjectId },
        { assignedTo: userObjectId }
      ]
    }).select('_id');
    
    // Step 3: Mark all unseen lead chat messages as seen
    const leadChatResult = await this.leadChatModel.updateMany(
      {
        leadId: { $in: userLeads.map(lead => lead._id) },
        isSeen: false,
        senderId: { $ne: userObjectId }
      },
      { $set: { isSeen: true } }
    );
    
    // Step 4: Mark all unseen ticket chat messages as seen
    const ticketChatResult = await this.chatMessageModel.updateMany(
      {
        ticketId: { $in: userTickets.map(ticket => ticket._id) },
        isSeen: false,
        senderId: { $ne: userObjectId }
      },
      { $set: { isSeen: true } }
    );
    
    // Return the result with counts of updated messages
    return getSuccessResponse({
      leadMessagesMarkedSeen: leadChatResult.modifiedCount,
      ticketMessagesMarkedSeen: ticketChatResult.modifiedCount,
      totalMessagesMarkedSeen: leadChatResult.modifiedCount + ticketChatResult.modifiedCount
    }, HttpResponseMessage.OK);
  }
  
}
