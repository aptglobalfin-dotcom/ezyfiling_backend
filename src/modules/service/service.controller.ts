import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { ServicePlanService } from './service.service';
import { ServiceType, QuestionId } from './enums';
import { Public } from '../../common/decorators/public.decorator';
import { GetServicesByCountryDto } from './dto/get-services.dto';

@Public()
@Controller({
  version: '1',
  path: 'services',
})
export class ServiceController {
  constructor(private readonly servicePlanService: ServicePlanService) {}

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

  @Get('countries')
  async getCountries() {
    return this.servicePlanService.getAllCountries();
  }

  @Get('by-country')
  async getServicesByCountry(@Query() query: GetServicesByCountryDto) {
    return this.servicePlanService.getServicesByCountry(
      query.countryIdentifiers,
    );
  }

  @Get(':serviceType')
  async getServiceDetails(@Param('serviceType') serviceType: ServiceType) {
    return this.servicePlanService.getServiceDetails(serviceType);
  }

  @Get()
  async getAllServices() {
    return this.servicePlanService.getAllServices();
  }
}
