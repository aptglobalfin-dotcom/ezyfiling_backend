import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ServiceController } from './service.controller';
import { ServicePlanService } from './service.service';
import { Service, ServiceSchema } from './schemas/service.schema';
import { PlanGroup, PlanGroupSchema } from './schemas/plan-group.schema';
import { Question, QuestionSchema } from './schemas/question.schema';
import { Plan, PlanSchema } from './schemas/plan.schema';
import { Country, CountrySchema } from './schemas/country.schema';
import { OrganizationModule } from '../organization/organization.module';
import { LeadModule } from '../lead/lead.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Service.name, schema: ServiceSchema },
      { name: PlanGroup.name, schema: PlanGroupSchema },
      { name: Question.name, schema: QuestionSchema },
      { name: Plan.name, schema: PlanSchema },
      { name: Country.name, schema: CountrySchema },
    ]),
    OrganizationModule,
    forwardRef(() => LeadModule),
  ],
  controllers: [ServiceController],
  providers: [ServicePlanService],
  exports: [ServicePlanService],
})
export class ServiceModule {}
