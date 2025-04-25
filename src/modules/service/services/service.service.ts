import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Service } from '../schemas/service.schema';
import { PlanGroup } from '../schemas/plan-group.schema';
import { Plan } from '../schemas/plan.schema';
import {
  ServiceType,
  QuestionId,
  QuestionType,
  CountryName,
  CountryCode,
  CountryIdentifier,
  AnswerOption,
  ctaType,
} from '../enums';
import { countries, countryTaxConfig, seedData } from '../seed/data';
import { Question } from '../schemas/question.schema';
// import { IPlanGroupResponse } from './interfaces/service.interface';
import { IServiceResponse } from '../interfaces/service.interface';
import { getSuccessResponse } from '../../../utils/response/success.response';
import { HttpResponseMessage } from '../../../common/enums/http-response-message';
import { IPlanData, IPlanGroupData } from '../interfaces/plan-group.interface';
import { Country } from '../schemas/country.schema';
import { OrganizationUserService } from '../../organization/services/org-user.service';
import { UserType } from '../../lead/enums';
import { LeadService } from '../../lead/lead.service';
import { CouponService } from './coupon.service';
import { GetCountriesDto } from '../dto/get-contries.dto';
import { RoleName } from '../../organization/enums/role-name.enum';
import { Model, Types } from 'mongoose';
import { TaxService } from '../../payment/services/tax.service';
import { CountrySequence } from '../constants/country.sequence';

@Injectable()
export class ServicePlanService {
  constructor(
    @InjectModel(Service.name) private serviceModel: Model<Service>,
    @InjectModel(Country.name) private countryModel: Model<Country>,
    @InjectModel(PlanGroup.name) private planGroupModel: Model<PlanGroup>,
    @InjectModel(Question.name) private questionModel: Model<Question>,
    @InjectModel(Plan.name) private planModel: Model<Plan>,
    @Inject(forwardRef(() => OrganizationUserService))
    private readonly orgUserService: OrganizationUserService,
    @Inject(forwardRef(() => LeadService))
    private readonly leadService: LeadService,
    private readonly couponService: CouponService,
    @Inject(forwardRef(() => TaxService))
    private readonly taxService: TaxService,
  ) {}

  async getServiceDetails(serviceType: ServiceType): Promise<IServiceResponse> {
    const service = await this.serviceModel
      .findOne({ name: serviceType })
      .populate({
        path: 'countries',
        model: 'Country',
        select: 'name code identifier taxConfig isActive',
      })
      .populate({
        path: 'plans',
        model: 'Plan',
        populate: {
          path: 'service',
          model: 'Service',
          populate: {
            path: 'countries',
            model: 'Country',
            select: 'name code identifier taxConfig isActive',
          },
        },
      })
      .populate({
        path: 'planGroups',
        model: 'PlanGroup',
        match: { parentGroup: { $exists: false } }, // Get only top-level groups
        populate: [
          {
            path: 'subGroups',
            model: 'PlanGroup',
            populate: [
              {
                path: 'subGroups', // Nested subgroups if needed
                model: 'PlanGroup',
                select: 'name description price type',
              },
              {
                path: 'plans',
                model: 'Plan',
                select: 'name description price features icon logic type notes',
              },
            ],
          },
        ],
      })
      .exec();

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    // Filter out inactive countries and their tax configs
    service.countries = service.countries.filter(
      (country: any) => country.isActive,
    );

    return getSuccessResponse(
      this.transformServiceResponse(service),
      HttpResponseMessage.OK,
    );
  }

  private evaluatePlanLogic(
    logic: string,
    answers: Record<QuestionId, any>,
  ): boolean {
    // Split by comma to get AND conditions
    const andConditions = logic.split(',');

    // Check each AND condition
    return andConditions.every((andCondition) => {
      // Split by | to get OR conditions
      const orConditions = andCondition.split('|');

      // Return true if any OR condition matches
      return orConditions.some((condition) => {
        const [questionId, expectedAnswer] = condition.split(':');
        return answers[questionId as QuestionId] === expectedAnswer;
      });
    });
  }

  private transformServiceResponse(service: any): IServiceResponse {
    return {
      id: service._id,
      name: service.name,
      description: service.description,
      countries: service.countries,
      plans:
        service?.directPlan === true
          ? service.plans?.map((plan) => ({
              id: plan._id,
              name: plan.name,
              serviceName: service.name,
              description: plan.description,
              price: plan.price,
              ctaType: plan.ctaType,
              sacCode: plan.sacCode,
              descriptionOfCode: plan.descriptionOfCode,
              features: plan.features,
              notes: plan.notes,
              priceType: plan.priceType,
              type: plan.type,
              icon: plan.icon,
              logic: plan.logic,
              requiredDocuments: plan.requiredDocuments,
              questions: plan.questions,
              per_hour: plan.per_hour,
              service: plan.service,
              lumpsum: plan.lumpsum,
            })) || []
          : [],
      planGroups:
        service.planGroups?.map((group) => ({
          id: group._id,
          name: group.name,
          description: group.description,
          price: group.price,
          questions: group.questions,
          lumpsum: group.lumpsum,
          plans:
            group?.plans?.map((plan) => ({
              id: plan._id,
              name: plan.name,
              serviceName: service.name,
              description: plan.description,
              price: plan.price,
              sacCode: plan.sacCode,
              ctaType: plan.ctaType,
              descriptionOfCode: plan.descriptionOfCode,
              features: plan.features,
              notes: plan.notes,
              priceType: plan.priceType,
              type: plan.type,
              icon: plan.icon,
              logic: plan.logic,
              requiredDocuments: plan.requiredDocuments,
              questions: plan.questions,
              per_hour: plan.per_hour,
            })) || [],
          subGroups: group.subGroups?.map((subGroup) => ({
            id: subGroup._id,
            name: subGroup.name,
            description: subGroup.description,
            price: subGroup.price,
            features: subGroup.features,
            questions: subGroup.questions,
            lumpsum: subGroup.lumpsum,
            ctaType: subGroup.ctaType,
            notes: subGroup.notes,
            plans:
              subGroup?.plans?.map((plan) => ({
                id: plan._id,
                name: plan.name,
                serviceName: service.name,
                description: plan.description,
                price: plan.price,
                ctaType: plan.ctaType,
                sacCode: plan.sacCode,
                descriptionOfCode: plan.descriptionOfCode,
                features: plan.features,
                notes: plan.notes,
                priceType: plan.priceType,
                type: plan.type,
                icon: plan.icon,
                logic: plan.logic,
                requiredDocuments: plan.requiredDocuments,
                questions: plan.questions,
                lumpsum: plan.lumpsum,
                per_hour: plan.per_hour,
              })) || [],
          })),
        })) || [],
    };
  }

  async seedData() {
    // Seed countries first
    await this.seedCountries();
    for (const serviceData of seedData?.services || []) {
      // Find or create countries first
      const countryIds = await Promise.all(
        (serviceData.countries || []).map(async (countryId) => {
          const countryTax = countryTaxConfig[countryId] || { taxConfig: [] };
          const country = await this.countryModel.findOneAndUpdate(
            { identifier: countryId },
            {
              identifier: countryId,
              name: CountryName[countryId],
              code: CountryCode[countryId],
              isActive: true,
              taxConfig: countryTax.taxConfig,
              sequenceNo: CountrySequence[countryId],
            },
            { upsert: true, new: true },
          );
          return country._id;
        }),
      );

      const service = await this.serviceModel.findOneAndUpdate(
        { name: serviceData.name },
        {
          $set: {
            name: serviceData.name,
            description: serviceData.description,
            countries: countryIds,
            plans: [], // Initialize plans array
            planGroups: [], // Initialize planGroups array
          },
        },
        { upsert: true, new: true },
      );

      // Process direct plans if they exist
      if (serviceData.plans && serviceData.plans.length > 0) {
        const planIds = await this.processPlans(
          serviceData.plans as IPlanData[],
          null, // No plan group for direct plans
          new Types.ObjectId(service.id),
        );
        service.directPlan = true;
        service.plans = planIds as Types.ObjectId[];
      }

      // Process plan groups
      for (const groupData of (serviceData?.planGroups ||
        []) as IPlanGroupData[]) {
        const planGroup = await this.planGroupModel.findOneAndUpdate(
          { type: groupData.type, serviceId: service._id },
          {
            name: groupData.name,
            description: groupData.description,
            features: groupData.features || [],
            price: groupData.price,
            lumpsum: groupData.lumpsum,
            type: groupData.type,
            serviceId: service._id,
            subGroups: [],
            questions: [],
            plans: [],
          },
          { upsert: true, new: true },
        );

        // Process subgroups
        if (groupData?.subGroups && groupData.subGroups.length > 0) {
          const subGroupIds = await this.processSubGroups(
            groupData.subGroups,
            service.id,
            planGroup.id,
          );
          planGroup.subGroups = subGroupIds;
        }

        // Process questions
        if (groupData?.questions && groupData.questions.length > 0) {
          const questionIds = await this.processQuestions(
            groupData.questions,
            planGroup._id.toString(),
          );
          planGroup.questions = questionIds;
        }

        // Process plans
        if (groupData?.plans && groupData.plans.length > 0) {
          const planIds = await this.processPlans(
            groupData.plans,
            planGroup._id as Types.ObjectId,
            service._id as Types.ObjectId,
          );
          planGroup.plans = planIds as Types.ObjectId[];
        }

        await planGroup.save();

        if (!service.planGroups.includes(planGroup._id as Types.ObjectId)) {
          service.planGroups.push(planGroup._id as Types.ObjectId);
        }
      }

      await service.save();
    }

    return {
      message: 'Data seeded successfully',
      stats: {
        services: await this.serviceModel.countDocuments(),
        countries: await this.countryModel.countDocuments(),
        planGroups: await this.planGroupModel.countDocuments(),
        questions: await this.questionModel.countDocuments(),
        plans: await this.planModel.countDocuments(),
      },
    };
  }

  async seedCountries() {
    for (const country of countries) {
      const countryTax = countryTaxConfig[country] || { taxConfig: [] };
      await this.countryModel.findOneAndUpdate(
        { identifier: country },
        {
          identifier: country,
          name: CountryName[country],
          code: CountryCode[country],
          isActive: true,
          taxConfig: countryTax.taxConfig,
          sequenceNo: CountrySequence[country],
        },
        { upsert: true, new: true },
      );
    }
  }

  private async processQuestions(questions: any[], planGroupId: string) {
    const questionIds = [];
    for (const questionData of questions) {
      if (questionData.type === QuestionType.GROUP) {
        const groupQuestion = await this.questionModel.findOneAndUpdate(
          {
            questionId: questionData.questionId,
            planGroupId: planGroupId,
          },
          {
            text: questionData.text,
            type: questionData.type,
            planGroupId: planGroupId,
          },
          { upsert: true, new: true },
        );
        questionIds.push(groupQuestion._id);

        for (const subQuestion of questionData.questions) {
          const subQ = await this.questionModel.findOneAndUpdate(
            {
              questionId: subQuestion.questionId,
              planGroupId: planGroupId,
            },
            {
              ...subQuestion,
              planGroupId: planGroupId,
            },
            { upsert: true, new: true },
          );
          questionIds.push(subQ._id);
        }
      } else {
        const question = await this.questionModel.findOneAndUpdate(
          {
            questionId: questionData.questionId,
            planGroupId: planGroupId,
          },
          {
            ...questionData,
            planGroupId: planGroupId,
          },
          { upsert: true, new: true },
        );
        questionIds.push(question._id);
      }
    }
    return questionIds;
  }

  private async processSubGroups(
    subGroups: any[],
    serviceId: string,
    parentGroupId: string,
  ) {
    const subGroupIds = [];

    for (const subGroupData of subGroups) {
      const subGroup = await this.planGroupModel.findOneAndUpdate(
        {
          name: subGroupData.name,
          serviceId: serviceId,
          parentGroup: parentGroupId,
        },
        {
          name: subGroupData.name,
          description: subGroupData.description,
          features: subGroupData.features,
          price: subGroupData.price,
          lumpsum: subGroupData.lumpsum,
          notes: subGroupData.notes,
          ctaType: subGroupData.ctaType,
          type: subGroupData.type,
          serviceId: serviceId,
          parentGroup: parentGroupId,
        },
        { upsert: true, new: true },
      );

      // Process Questions for SubGroup if they exist
      if (subGroupData.questions && subGroupData.questions.length > 0) {
        const questionIds = await this.processQuestions(
          subGroupData.questions,
          subGroup.id,
        );
        subGroup.questions = questionIds;
      }

      // Process Plans for SubGroup if they exist
      if (subGroupData.plans && subGroupData.plans.length > 0) {
        const planIds = await this.processPlans(
          subGroupData.plans,
          subGroup.id,
          new Types.ObjectId(serviceId),
        );
        subGroup.plans = planIds as Types.ObjectId[];
        // Find and update the service to add these plans
        await this.serviceModel.findByIdAndUpdate(serviceId, {
          $addToSet: { plans: { $each: planIds } },
        });
      }

      await subGroup.save();
      subGroupIds.push(subGroup._id);
    }

    return subGroupIds;
  }

  async evaluatePlansForUser(
    planGroupId: string,
    answers: Record<QuestionId, any>,
  ) {
    const planGroup = await this.planGroupModel
      .findById(planGroupId)
      .populate({
        path: 'plans',
        model: 'Plan',
        populate: {
          path: 'service',
          model: 'Service',
          populate: {
            path: 'countries',
            model: 'Country',
            select: 'name code identifier taxConfig isActive',
          },
        },
      })
      .populate({
        path: 'questions',
        populate: 'subQuestions',
      })
      .populate('serviceId')
      .exec();

    if (!planGroup) {
      throw new NotFoundException('Plan group not found');
    }

    const plans = planGroup.plans as unknown as Plan[];

    // Transform plans to include tax information
    const transformedPlans = plans.map((plan: any) => {
      // Filter active countries and their tax configs
      const activeCountries = plan.service?.countries
        ?.filter((country: any) => country.isActive)
        .map((country: any) => ({
          id: country._id,
          name: country.name,
          code: country.code,
          identifier: country.identifier,
          taxConfig:
            country.taxConfig?.filter((tax: any) => tax.isActive) || [],
        }));

      return {
        ...plan.toObject(),
        serviceName: plan.service?.name,
        countries: activeCountries || [],
      };
    });

    // Special handling for INCOME_BUSINESS
    if (answers[QuestionId.INCOME_BUSINESS] === AnswerOption.YES) {
      const businessPlans = transformedPlans
        .filter((plan) => this.evaluatePlanLogic(plan.logic, answers))
        .slice(0, 2);
      return getSuccessResponse(businessPlans, HttpResponseMessage.OK);
    }

    // Find first matching plan
    const matchingPlan = transformedPlans.find((plan) =>
      this.evaluatePlanLogic(plan.logic, answers),
    );

    // Return first matching plan if found, otherwise return all plans
    const resultPlans = matchingPlan ? [matchingPlan] : transformedPlans;

    return getSuccessResponse(resultPlans, HttpResponseMessage.OK);
  }

  async getAllServices(): Promise<IServiceResponse[]> {
    const services = await this.serviceModel
      .find()
      .populate({
        path: 'countries',
        model: 'Country',
        select: 'name code identifier taxConfig isActive',
      })
      .populate({
        path: 'plans',
        model: 'Plan',
        populate: {
          path: 'service',
          model: 'Service',
          populate: {
            path: 'countries',
            model: 'Country',
            select: 'name code identifier taxConfig isActive',
          },
        },
      })
      .populate({
        path: 'planGroups',
        model: 'PlanGroup',
        match: { parentGroup: { $exists: false } }, // Get only top-level groups
        populate: {
          path: 'subGroups',
          model: 'PlanGroup',
          populate: [
            {
              path: 'subGroups', // Nested subgroups if needed
              model: 'PlanGroup',
              select: 'name description price type',
            },
          ],
        },
      })
      .lean()
      .exec();

    return getSuccessResponse(
      services.map(this.transformServiceResponse),
      HttpResponseMessage.OK,
    );
  }

  async getPlanGroupQuestions(groupId: string) {
    const planGroup = await this.planGroupModel
      .findById(groupId)
      .populate({
        path: 'questions',
        model: 'Question',
      })
      .lean()
      .exec();

    if (!planGroup) {
      throw new NotFoundException('Plan group not found');
    }

    const allQuestions = planGroup.questions as any[];

    // Get standalone and group questions
    const mainQuestions = allQuestions.filter((q) => !q.groupId);

    // Organize into hierarchy
    const hierarchicalQuestions = mainQuestions.map((question) => {
      if (question.type === QuestionType.GROUP) {
        return {
          ...question,
          questions: allQuestions.filter(
            (q) => q.groupId === question.questionId,
          ),
        };
      }
      return question;
    });

    return getSuccessResponse(hierarchicalQuestions, HttpResponseMessage.OK);
  }

  async getPlanGroupDetails(groupId: string) {
    const planGroup = await this.planGroupModel
      .findById(groupId)
      .populate([
        {
          path: 'questions',
          model: 'Question',
        },
        {
          path: 'plans',
          model: 'Plan',
          populate: {
            path: 'service',
            model: 'Service',
            populate: {
              path: 'countries',
              model: 'Country',
              select: 'name code identifier taxConfig isActive',
            },
          },
        },
        {
          path: 'subGroups',
          model: 'PlanGroup',
          populate: [
            {
              path: 'questions',
              model: 'Question',
            },
            {
              path: 'plans',
              model: 'Plan',
              populate: {
                path: 'service',
                model: 'Service',
                populate: {
                  path: 'countries',
                  model: 'Country',
                  select: 'name code identifier taxConfig isActive',
                },
              },
            },
          ],
        },
      ])
      .lean()
      .exec();

    if (!planGroup) {
      throw new NotFoundException('Plan group not found');
    }

    // Transform main group questions
    const mainQuestions = planGroup.questions.filter((q: any) => !q.groupId);
    const transformedMainQuestions = mainQuestions.map((question: any) => {
      if (question.type === QuestionType.GROUP) {
        return {
          ...question,
          questions: planGroup.questions.filter(
            (q: any) => q.groupId === question.questionId,
          ),
        };
      }
      return question;
    });

    // Transform subgroup questions and add tax information
    const transformedSubGroups = planGroup.subGroups?.map((subGroup: any) => {
      const subGroupQuestions = subGroup.questions.filter((q) => !q.groupId);
      const transformedSubGroupQuestions = subGroupQuestions.map(
        (question: any) => {
          if (question.type === QuestionType.GROUP) {
            return {
              ...question,
              questions: subGroup.questions.filter(
                (q: any) => q.groupId === question.questionId,
              ),
            };
          }
          return question;
        },
      );

      // Add serviceName and tax information to each plan in subgroup
      const plansWithServiceName =
        subGroup.plans?.map((plan: any) => ({
          ...plan,
          serviceName: plan.service?.name,
        })) || [];

      return {
        id: subGroup._id,
        name: subGroup.name,
        description: subGroup.description,
        price: subGroup.price,
        type: subGroup.type,
        questions: transformedSubGroupQuestions,
        plans: plansWithServiceName,
        lumpsum: subGroup.lumpsum,
        ctaType: subGroup.ctaType,
        notes: subGroup.notes,
      };
    });

    // Add serviceName and tax information to each plan in main group
    const mainPlansWithServiceName =
      planGroup.plans?.map((plan: any) => {
        // Filter active countries and their tax configs
        const activeCountries = plan.service?.countries
          ?.filter((country: any) => country.isActive)
          .map((country: any) => ({
            id: country._id,
            name: country.name,
            code: country.code,
            identifier: country.identifier,
            taxConfig:
              country.taxConfig?.filter((tax: any) => tax.isActive) || [],
          }));

        return {
          ...plan,
          serviceName: plan.service?.name,
          countries: activeCountries || [],
        };
      }) || [];

    return getSuccessResponse(
      {
        id: planGroup._id,
        name: planGroup.name,
        description: planGroup.description,
        price: planGroup.price,
        type: planGroup.type,
        questions: transformedMainQuestions,
        plans: mainPlansWithServiceName,
        subGroups: transformedSubGroups,
        lumpsum: planGroup.lumpsum,
      },
      HttpResponseMessage.OK,
    );
  }

  async getAllCountries(query: GetCountriesDto) {
    const countries = await this.countryModel
      .find({ isActive: true })
      .select('name identifier code sequenceNo')
      .sort({ sequenceNo: 1 })
      .lean()
      .exec();
    const { userId } = query;
    if (userId) {
      const user = await this.orgUserService.getUserById(userId);
      if (user.data.role.name === RoleName.SUPER_ADMIN) {
        return getSuccessResponse(countries, HttpResponseMessage.OK);
      } else {
        return getSuccessResponse(user.data.countries, HttpResponseMessage.OK);
      }
    }

    return getSuccessResponse(countries, HttpResponseMessage.OK);
  }

  async getServicesByCountry(countryIdentifiers: CountryIdentifier[]) {
    const countries = await this.countryModel.find({
      identifier: { $in: countryIdentifiers },
      isActive: true,
    });

    if (!countries.length) {
      throw new NotFoundException('Countries not found');
    }

    const countryIds = countries.map((country) => country._id);

    const services = await this.serviceModel
      .find({ countries: { $in: countryIds } })
      .populate({
        path: 'countries',
        model: 'Country',
        select: 'name code identifier',
      })
      .populate({
        path: 'planGroups',
        model: 'PlanGroup',
        match: { parentGroup: { $exists: false } }, // Get only top-level groups
        populate: {
          path: 'subGroups',
          model: 'PlanGroup',
          populate: [
            {
              path: 'subGroups', // Nested subgroups if needed
              model: 'PlanGroup',
              select: 'name description price type',
            },
          ],
        },
      })
      .lean()
      .exec();

    return getSuccessResponse(
      services.map(this.transformServiceResponse),
      HttpResponseMessage.OK,
    );
  }

  async getPlanById(planId: string) {
    const plan = await this.planModel.findById(planId).populate({
      path: 'service',
      populate: {
        path: 'countries',
        model: 'Country',
      },
    });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }
    return getSuccessResponse(plan, HttpResponseMessage.OK);
  }

  async getMyServicesList(
    userId: string,
    userType: UserType,
  ): Promise<Partial<any>[]> {
    if (userType === UserType.ORGANIZATION_USER) {
      const orgUser = await this.orgUserService.getUserById(userId);

      if (!orgUser?.service?.length) {
        return getSuccessResponse([], HttpResponseMessage.OK);
      }

      const services = await this.serviceModel
        .find({ _id: { $in: orgUser.service } })
        .select('name description')
        .lean()
        .exec();

      return getSuccessResponse(services, HttpResponseMessage.OK);
    }

    // For regular users, get services through leads
    const userLeads = await this.leadService.getMyAllLeads(userId, userType);
    const serviceIds = [
      ...new Set(
        (userLeads?.data ?? [])
          .map((lead) => lead?.plan?.service?._id)
          .filter(Boolean),
      ),
    ];

    const services = await this.serviceModel
      .find({ _id: { $in: serviceIds } })
      .select('name description')
      .hint({ _id: 1 })
      .lean()
      .exec();

    return getSuccessResponse(services, HttpResponseMessage.OK);
  }

  async getDiscountedPlanPrice(
    planId: string,
    couponCode: string,
    userId: string,
  ) {
    // Get the discount calculation from coupon service
    const discountResult =
      await this.couponService.validateAndCalculateDiscount(
        planId,
        couponCode,
        userId,
      );

    // Get plan details to access the country information
    const plan = await this.planModel
      .findById(planId)
      .populate({
        path: 'service',
        populate: {
          path: 'countries',
          model: 'Country',
        },
      })
      .lean();

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    return {
      ...discountResult,
    };
  }

  async processPlans(
    plans: IPlanData[],
    planGroupId: Types.ObjectId,
    serviceId: Types.ObjectId,
  ) {
    const planIds = await Promise.all(
      plans.map(async (planData) => {
        const plan = await this.planModel.findOneAndUpdate(
          { name: planData.name, planGroupId },
          {
            name: planData.name,
            type: planData.type,
            description: planData.description,
            price: planData.price,
            ctaType: planData.ctaType,
            lumpsum: planData.lumpsum,
            sacCode: planData.sacCode,
            descriptionOfCode: planData.descriptionOfCode,
            per_hour: planData.per_hour || false,
            priceType: planData.priceType,
            planDuration: planData?.planDuration,
            features: planData.features,
            notes: planData.notes,
            icon: planData.icon,
            logic: planData.logic,
            requiredDocuments: planData?.requiredDocuments?.map((doc) => ({
              inputType: doc.inputType,
              name: doc.name,
              description: doc.description,
              docLink: doc.docLink,
            })),
            service: new Types.ObjectId(serviceId),
            planGroupId,
            questions: planData?.questions?.map((question) => ({
              key: question.key,
              label: question.label,
              format: question.format,
              required: question.required,
            })),
          },
          { upsert: true, new: true },
        );

        // Update the service to include this plan
        // await this.serviceModel.findByIdAndUpdate(serviceId, {
        //   $addToSet: { plans: plan._id },
        // });

        return plan._id;
      }),
    );
    return planIds;
  }

  async getServicesByIds(serviceIds: Types.ObjectId[]): Promise<any[]> {
    if (!serviceIds?.length) {
      return [];
    }

    const services = await this.serviceModel
      .find({ _id: { $in: serviceIds } })
      .select('name')
      .lean()
      .exec();

    return services;
  }
  async getCountriesByIds(countryIds: Types.ObjectId[]): Promise<any[]> {
    if (!countryIds?.length) {
      return [];
    }

    return this.countryModel
      .find({ _id: { $in: countryIds } })
      .select('name')
      .lean()
      .exec();
  }

  async getServicesByCountryIds(countryIds: Types.ObjectId[]) {
    const services = await this.serviceModel
      .find({ countries: { $in: countryIds } })
      .populate({
        path: 'countries',
        model: 'Country',
        select: 'name code identifier',
      })
      .lean()
      .exec();

    return getSuccessResponse(
      services.map(this.transformServiceResponse),
      HttpResponseMessage.OK,
    );
  }
}
