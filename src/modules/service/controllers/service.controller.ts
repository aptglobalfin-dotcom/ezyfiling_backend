import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { ServicePlanService } from '../services/service.service';
import { ServiceType, QuestionId } from '../enums';
import { Public } from '../../../common/decorators/public.decorator';
import { GetServicesByCountryDto } from '../dto/get-services-by-countries.dto';
import { GetPlanDto } from '../dto/get-plan.dto';
import { ExtractUserId } from '../../../common/decorators/extract-userid';
import { GetServicesDto } from '../dto/get-my-services.dto';
import { GetCountriesDto } from '../dto/get-contries.dto';

@Controller({
  version: '1',
  path: 'services',
})
export class ServiceController {
  constructor(private readonly servicePlanService: ServicePlanService) {}

  @Get('list/me')
  async getMyServicesList(
    @ExtractUserId() userId: string,
    @Query() query: GetServicesDto,
  ) {
    return this.servicePlanService.getMyServicesList(userId, query.userType);
  }

  // @Get('plan-groups/:groupId/plans')
  // async getPlanGroupPlans(@Param('groupId') groupId: string) {
  //   return this.servicePlanService.getPlanGroupPlans(groupId);
  // }

  @Public()
  @Get('plan-groups/:groupId')
  async getPlanGroupDetails(@Param('groupId') groupId: string) {
    return this.servicePlanService.getPlanGroupDetails(groupId);
  }

  @Public()
  @Post('evaluate-plans')
  async evaluatePlans(
    @Body('planGroupId') planGroupId: string,
    @Body('answers') answers: Record<QuestionId, any>,
  ) {
    return this.servicePlanService.evaluatePlansForUser(planGroupId, answers);
  }

  @Public()
  @Post('seed')
  async seedData() {
    return this.servicePlanService.seedData();
  }

  @Public()
  @Get('countries')
  async getCountries(@Query() query: GetCountriesDto) {
    return this.servicePlanService.getAllCountries(query);
  }

  @Public()
  @Get('by-country')
  async getServicesByCountry(@Query() query: GetServicesByCountryDto) {
    return this.servicePlanService.getServicesByCountry(
      query.countryIdentifiers,
    );
  }

  @Public()
  @Get('plans/:planId')
  async getPlan(@Param() getPlanDto: GetPlanDto) {
    return this.servicePlanService.getPlanById(getPlanDto.planId);
  }

  @Get('discounted-price')
  async getDiscountedPlanPrice(
    @Query('planId') planId: string,
    @Query('couponCode') couponCode: string,
  ) {
    return this.servicePlanService.getDiscountedPlanPrice(planId, couponCode);
  }

  @Public()
  @Get(':serviceType')
  async getServiceDetails(@Param('serviceType') serviceType: ServiceType) {
    return this.servicePlanService.getServiceDetails(serviceType);
  }

  @Public()
  @Get()
  async getAllServices() {
    return this.servicePlanService.getAllServices();
  }
}
