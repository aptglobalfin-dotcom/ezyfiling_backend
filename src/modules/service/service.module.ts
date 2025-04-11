import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ServiceController } from './controllers/service.controller';
import { ServicePlanService } from './services/service.service';
import { Service, ServiceSchema } from './schemas/service.schema';
import { PlanGroup, PlanGroupSchema } from './schemas/plan-group.schema';
import { Question, QuestionSchema } from './schemas/question.schema';
import { Plan, PlanSchema } from './schemas/plan.schema';
import { Country, CountrySchema } from './schemas/country.schema';
import { OrganizationModule } from '../organization/organization.module';
import { LeadModule } from '../lead/lead.module';
import { Coupon, CouponSchema } from './schemas/coupon.schema';
import { CouponController } from './controllers/coupon.controller';
import { CouponService } from './services/coupon.service';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Service.name, schema: ServiceSchema },
      { name: PlanGroup.name, schema: PlanGroupSchema },
      { name: Question.name, schema: QuestionSchema },
      { name: Plan.name, schema: PlanSchema },
      { name: Country.name, schema: CountrySchema },
      { name: Coupon.name, schema: CouponSchema },
    ]),
    forwardRef(() => OrganizationModule),
    forwardRef(() => LeadModule),
    forwardRef(() => PaymentModule),
  ],
  controllers: [ServiceController, CouponController],
  providers: [ServicePlanService, CouponService],
  exports: [ServicePlanService, CouponService],
})
export class ServiceModule {}
