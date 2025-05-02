import { forwardRef, Global, Module } from '@nestjs/common';
import { ChatGateway } from './chat.gateway';
import { TicketModule } from '../../modules/ticket/ticket.module';
import{LeadModule} from '../../modules/lead/lead.module';

@Global()
@Module({
  imports:[forwardRef(() => TicketModule),forwardRef(() => LeadModule)],
  providers: [ChatGateway],
  exports: [ChatGateway], // so you can inject it into your service
})
export class ChatModule {}
