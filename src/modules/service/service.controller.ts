import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ServicePlanService } from './service.service';
import { ServiceType, QuestionId } from './enums';
import { Public } from '../../common/decorators/public.decorator';

@Public()
@Controller({
  version: '1',
  path: 'services',
})
export class ServiceController {
  constructor(private readonly servicePlanService: ServicePlanService) {}

  @Get(':serviceType')
  async getServiceDetails(@Param('serviceType') serviceType: ServiceType) {
    return this.servicePlanService.getServiceDetails(serviceType);
  }

  @Get()
  async getAllServices() {
    return this.servicePlanService.getAllServices();
  }

  // @Get('plan-groups/:groupId/questions')
  // async getPlanGroupQuestions(@Param('groupId') groupId: string) {
  //   return this.servicePlanService.getPlanGroupQuestions(groupId);
  // }

  // @Get('plan-groups/:groupId/plans')
  // async getPlanGroupPlans(@Param('groupId') groupId: string) {
  //   return this.servicePlanService.getPlanGroupPlans(groupId);
  // }

  @Get('plan-groups/:groupId')
  async getPlanGroupDetails(@Param('groupId') groupId: string) {
    return this.servicePlanService.getPlanGroupDetails(groupId);
  }

  @Post('evaluate-plans')
  async evaluatePlans(
    @Body('planGroupId') planGroupId: string,
    @Body('answers') answers: Record<QuestionId, any>,
  ) {
    return this.servicePlanService.evaluatePlansForUser(planGroupId, answers);
  }

  @Post('seed')
  async seedData() {
    return this.servicePlanService.seedData();
  }
}
