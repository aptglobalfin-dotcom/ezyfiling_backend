import { Controller, Post, Get, Body, Param, Patch } from '@nestjs/common';
import { PartnerOnboardingService } from './partner-onboarding.service';
import { CreatePartnerDto } from './dto/create-partner.dto';
import { GetRequirementsDto } from './dto/get-requirements.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { Public } from '../../common/decorators/public.decorator';

@Controller({
  path: 'partner-onboarding',
  version: '1',
})
export class PartnerOnboardingController {
  constructor(
    private readonly partnerOnboardingService: PartnerOnboardingService,
  ) {}

  @Public()
  @Post()
  async create(@Body() createPartnerDto: CreatePartnerDto) {
    return this.partnerOnboardingService.create(createPartnerDto);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.partnerOnboardingService.findById(id);
  }

  @Get()
  async findAll() {
    return this.partnerOnboardingService.findAll();
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateStatusDto,
  ) {
    return await this.partnerOnboardingService.updateStatus(
      id,
      updateStatusDto,
    );
  }

  @Public()
  @Post('requirements')
  async getRequirements(@Body() getRequirementsDto: GetRequirementsDto) {
    return this.partnerOnboardingService.getRequirements(
      getRequirementsDto.country,
      getRequirementsDto.services,
    );
  }
}
