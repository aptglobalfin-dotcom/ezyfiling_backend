import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { OrganizationUser } from '../schemas/organization-user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { getSuccessResponse } from '../../../utils/response/success.response';
import { HttpResponseMessage } from '../../../common/enums/http-response-message';
import { Role } from '../schemas/role.schema';
import { Designation } from '../schemas/designation.schema';
import { CreateOrgUserDto } from '../dto/create-org-user.dto';
import { UpdateOrgUserDto } from '../dto/update-org-user.dto';
import { UpdateUserStatusDto } from '../dto/update-org-user-status.dto';
import { GetOrgUsersQueryDto } from '../dto/get-users.dto';
import { DesignationLog } from '../schemas/designation-log.schema';
import { RoleName } from '../enums/role-name.enum';
import { generateStrongPassword } from '../../../utils/password/generate-password';
import { MailService } from '../../../services/mail/mail.service';
import { ConfigService } from '@nestjs/config';
import { ServicePlanService } from '../../../modules/service/services/service.service';
import { formatPlanName } from 'src/utils/format/format.plan.name';
@Injectable()
export class OrganizationUserService {
  private readonly hrEmails: string[];
  constructor(
    @InjectModel(OrganizationUser.name)
    private readonly orgUserModel: Model<OrganizationUser>,
    @InjectModel(Role.name)
    private readonly roleModel: Model<Role>,
    @InjectModel(Designation.name)
    private readonly designationModel: Model<Designation>,
    @InjectModel(DesignationLog.name)
    private readonly designationLogModel: Model<DesignationLog>,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => ServicePlanService))
    private readonly servicePlanService: ServicePlanService,
  ) {
    this.hrEmails = this.configService.get<string>('HR_EMAILS')?.split(',');
  }

  async createUser(createOrgUserDto: CreateOrgUserDto) {
    try {
      const password = generateStrongPassword();
      const hashedPassword = await bcrypt.hash(password, 10);

      const role = await this.roleModel.findById(createOrgUserDto.roleId);
      if (!role) {
        throw new NotFoundException('Role not found');
      }

      const designation = await this.designationModel.findById(
        createOrgUserDto.designationId,
      );
      if (!designation) {
        throw new NotFoundException('Designation not found');
      }

      if (createOrgUserDto.reportingManagerId) {
        const manager = await this.orgUserModel.findById(
          createOrgUserDto.reportingManagerId,
        );
        if (!manager) {
          throw new NotFoundException('Reporting manager not found');
        }
      }
      // Generate employee_id based on role
      const isPartner = role.name === RoleName.PARTNERS;
      const prefix = isPartner ? 'EZYP' : 'EZYE';

       // Count users based on role type
    let count;
    if (isPartner) {
      // Count partners - find the partner role and count users with that role
      const partnerRole = await this.roleModel.findOne({ name: RoleName.PARTNERS });
      count = await this.orgUserModel.countDocuments({
        role: partnerRole ? partnerRole._id : { $exists: false }
      });
    } else {
      // Count non-partners - find all roles except PARTNERS and count users
      const partnerRole = await this.roleModel.findOne({ name: RoleName.PARTNERS });
      count = await this.orgUserModel.countDocuments({
        role: { $ne: partnerRole ? partnerRole._id : { $exists: false } }
      });
    }
    
    // Generate the next number (count + 1)
    const nextNumber = count + 1;
    
    // Format with leading zeros (4 digits)
    const employee_id = `${prefix}${nextNumber.toString().padStart(4, '0')}`;
      

      // Get service names if serviceIds are provided
      let serviceNames: string[] = [];
      if (createOrgUserDto.serviceIds?.length > 0) {
        const services = await this.servicePlanService.getServicesByIds(
          createOrgUserDto.serviceIds.map(
            (serviceId) => new Types.ObjectId(serviceId),
          ),
        );
        serviceNames = services.map((service) => service.name);
      }

      const user = await this.orgUserModel.create({
        ...createOrgUserDto,
        employee_id,
        profileImage: new Types.ObjectId(createOrgUserDto.profileImageId),
        reportingManager: new Types.ObjectId(
          createOrgUserDto.reportingManagerId,
        ),
        role: new Types.ObjectId(createOrgUserDto.roleId),
        designation: new Types.ObjectId(createOrgUserDto.designationId),
        reportingTeam: createOrgUserDto.reportingTeamIds?.map(
          (reportingTeamId) => new Types.ObjectId(reportingTeamId),
        ),
        service: createOrgUserDto.serviceIds?.map(
          (serviceId) => new Types.ObjectId(serviceId),
        ),
        countries: createOrgUserDto.countryIds?.map(
          (countryId) => new Types.ObjectId(countryId),
        ),
        password: hashedPassword,
        permissions: createOrgUserDto.permissions || [],
      });

      // Update reporting manager's reporting team
      const reportingManager = await this.orgUserModel.findByIdAndUpdate(
        createOrgUserDto.reportingManagerId,
        {
          $push: {
            reportingTeam: new Types.ObjectId(user.id),
          },
        },
      );

      if (createOrgUserDto.reportingTeamIds) {
        // Update reporting team's reporting manager
        await this.orgUserModel.updateMany(
          {
            _id: { $in: createOrgUserDto.reportingTeamIds },
          },
          {
            $set: {
              reportingManager: new Types.ObjectId(user.id),
            },
          },
        );
      }

      // Add this after the user creation and before sending credentials email
      const roleName = role.name;
      const emailPromises = [];

      // Send notification to HR emails
      if (this.hrEmails.length > 0) {
        emailPromises.push(
          this.mailService.sendUserCreationNotification(
            this.hrEmails,
            user.name,
            user.email,
            roleName,
          ),
        );
        // Send notification to reporting manager if exists
        if (reportingManager && reportingManager.email) {
          emailPromises.push(
            this.mailService.sendUserCreationNotification(
              reportingManager.email,
              user.name,
              user.email,
              roleName,
            ),
          );
        }
      }

      // Send notification to reporting manager if exists
      if (createOrgUserDto.reportingManagerId) {
        const manager = await this.orgUserModel
          .findById(createOrgUserDto.reportingManagerId)
          .select('email')
          .exec();
        if (manager?.email) {
          emailPromises.push(
            this.mailService.sendUserCreationNotification(
              manager.email,
              user.name,
              user.email,
              roleName,
            ),
          );
        }
      }

      // Run email sending in background
      Promise.all(emailPromises).catch((error) => {
        console.error('Failed to send user creation notifications:', error);
      });

      // Send credentials email with service names and app URL
      this.mailService.sendUserCredentials(
        user.email,
        user.name,
        user.email,
        password,
        `${this.configService.get('APP_URL')}/login`, // web app login URL
        serviceNames,
      );

      const userObj = user.toObject();
      delete userObj.password;

      return getSuccessResponse(userObj, HttpResponseMessage.CREATED);
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('User with this email already exists');
      }
      throw error;
    }
  }

  async updateUser(
    id: string,
    updateUserDto: UpdateOrgUserDto,
    updatedBy: string,
  ) {
    try {
      const user = await this.orgUserModel.findById(id);

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Track changes
      const changes: string[] = [];

      // Fetch HR emails and reporting manager email
      const hrEmails = this.hrEmails;

      // Prepare recipients
      const recipients = [...hrEmails];

      // Helper function to track changes
      const trackChange = (field: string, oldValue: any, newValue: any) => {
        if (!newValue) return;
        if (oldValue !== newValue) {
          changes.push(
            `${field}: Changed from ${oldValue || 'None'} to ${newValue}`,
          );
        }
      };

      // Track all schema fields
      trackChange('Name', user.name, updateUserDto.name);
      trackChange('Email', user.email, updateUserDto.email);
      trackChange('Phone', user.phone, updateUserDto.phone);
      trackChange('State', user.state, updateUserDto.state);
      trackChange('Location', user.location, updateUserDto.location);
      trackChange('Hourly Rate', user.hourlyRate, updateUserDto.hourlyRate);
      trackChange(
        'Percentage Share',
        user.percentageShare,
        updateUserDto.percentageShare,
      );

      // Track complex fields
      if (
        updateUserDto.profileImageId &&
        user.profileImage?.toString() !== updateUserDto.profileImageId
      ) {
        changes.push('Profile Image: Updated');
      }

      if (
        updateUserDto.reportingManagerId &&
        user.reportingManager?.toString() !== updateUserDto.reportingManagerId
      ) {
        const oldManager = await this.orgUserModel
          .findById(user.reportingManager)
          .select('name')
          .exec();
        const newManager = await this.orgUserModel
          .findById(updateUserDto.reportingManagerId)
          .select('name')
          .exec();
        trackChange('Reporting Manager', oldManager?.name, newManager?.name);
      }

      if (
        updateUserDto.roleId &&
        user.role?.toString() !== updateUserDto.roleId
      ) {
        const oldRole = await this.roleModel
          .findById(user.role)
          .select('name')
          .exec();
        const newRole = await this.roleModel
          .findById(updateUserDto.roleId)
          .select('name')
          .exec();
        trackChange('Role', oldRole?.name, newRole?.name);
      }

      if (
        updateUserDto.designationId &&
        user.designation?.toString() !== updateUserDto.designationId
      ) {
        const oldDesignation = await this.designationModel
          .findById(user.designation)
          .select('name')
          .exec();
        const newDesignation = await this.designationModel
          .findById(updateUserDto.designationId)
          .select('name')
          .exec();
        trackChange('Designation', oldDesignation?.name, newDesignation?.name);
      }

      // Track array fields
      if (updateUserDto.countryIds) {
        const oldCountries = await this.servicePlanService.getCountriesByIds(
          user.countries,
        );
        const newCountries = await this.servicePlanService.getCountriesByIds(
          updateUserDto.countryIds.map((id) => new Types.ObjectId(id)),
        );
        trackChange(
          'Countries',
          oldCountries.map((c) => c.name).join(', '),
          newCountries.map((c) => c.name).join(', '),
        );
      }

      if (updateUserDto.reportingTeamIds) {
        const oldTeam = await this.orgUserModel
          .find({ _id: { $in: user.reportingTeam } })
          .select('name')
          .exec();
        const newTeam = await this.orgUserModel
          .find({ _id: { $in: updateUserDto.reportingTeamIds } })
          .select('name')
          .exec();
        trackChange(
          'Reporting Team',
          oldTeam.map((m) => m.name).join(', '),
          newTeam.map((m) => m.name).join(', '),
        );
      }

      if (updateUserDto.serviceIds) {
        const oldServices = await this.servicePlanService.getServicesByIds(
          user.service,
        );
        const newServices = await this.servicePlanService.getServicesByIds(
          updateUserDto.serviceIds.map((id) => new Types.ObjectId(id)),
        );
        trackChange(
          'Services',
          oldServices.map((s) => formatPlanName(s.name)).join(', '),
          newServices.map((s) => formatPlanName(s.name)).join(', '),
        );
      }

      const updatedUser = await this.orgUserModel.findByIdAndUpdate(
        id,
        {
          ...updateUserDto,
          profileImage: new Types.ObjectId(updateUserDto.profileImageId),
          reportingManager: new Types.ObjectId(
            updateUserDto.reportingManagerId,
          ),
          role: new Types.ObjectId(updateUserDto.roleId),
          designation: new Types.ObjectId(updateUserDto.designationId),
          reportingTeam: updateUserDto.reportingTeamIds?.map(
            (reportingTeamId) => new Types.ObjectId(reportingTeamId),
          ),
          service: updateUserDto.serviceIds?.map(
            (serviceId) => new Types.ObjectId(serviceId),
          ),
          countries: updateUserDto.countryIds?.map(
            (countryId) => new Types.ObjectId(countryId),
          ),
        },
        {
          new: true,
        },
      );

      // If designation is being updated, create job history entry
      if (
        updateUserDto.designationId &&
        user.designation.toString() !== updateUserDto.designationId
      ) {
        await this.designationLogModel.create({
          userId: user._id,
          fromDesignation: user.designation,
          toDesignation: updateUserDto.designationId,
          effectiveDate: new Date(),
          updatedBy: new Types.ObjectId(updatedBy),
        });
      }

      // Fetch the user who is performing the update
      const updatedByUser = await this.orgUserModel
        .findById(updatedBy)
        .select('name email')
        .exec();

      // Prepare additional details
      const additionalDetails = [
        updateUserDto.phone ? `Phone: ${updateUserDto.phone}` : '',
        updateUserDto.location ? `Location: ${updateUserDto.location}` : '',
        updateUserDto.hourlyRate
          ? `Hourly Rate: ${updateUserDto.hourlyRate}`
          : '',
        updateUserDto.percentageShare
          ? `Percentage Share: ${updateUserDto.percentageShare}`
          : '',
      ].filter(Boolean);

      const reportingManager = await this.orgUserModel.findById(
        user.reportingManager,
      );
      const reportingManagerEmail = reportingManager?.email;

      if (reportingManagerEmail) {
        recipients.push(reportingManagerEmail);
      }

      // Send email notification
      if (recipients.length > 0 && changes.length > 0) {
        this.mailService
          .sendUserUpdateNotification(
            recipients,
            user.name,
            updatedByUser?.name || 'an administrator',
            updatedByUser?.email || 'unknown',
            changes,
            additionalDetails,
          )
          .catch((error) => {
            console.error('Failed to send update notification:', error);
          });
      }

      return getSuccessResponse(updatedUser, HttpResponseMessage.OK);
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('User with this email already exists');
      }
      throw error;
    }
  }

  async getDesignationLogByUserId(userId: string) {
    const history = await this.designationLogModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('fromDesignation', 'name grade')
      .populate('toDesignation', 'name grade')
      .populate('updatedBy', 'name email')
      .sort({ effectiveDate: -1 });

    return getSuccessResponse(history, HttpResponseMessage.OK);
  }

  async updateUserStatus(
    id: string,
    { isActive }: UpdateUserStatusDto,
    updatedBy: string,
  ) {
    const user = await this.orgUserModel.findById(id).populate({
      path: 'role',
      select: 'name',
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if ((user.role as any).name === 'Super Admin') {
      throw new UnauthorizedException('Super Admin cannot be deactivated');
    }
    const updatedUser = await this.orgUserModel.findByIdAndUpdate(
      id,
      { isActive },
      { new: true },
    );

    // Track changes
    const changes = [`Status: Changed to ${isActive ? 'Active' : 'Inactive'}`];

    // Fetch the user who is performing the update
    const updatedByUser = await this.orgUserModel
      .findById(updatedBy)
      .select('name email')
      .exec();

    const emailBody = `
      <p>Dear HR/Reporting Manager,</p>
      <p>The following changes have been made to the profile of ${user.name} by ${updatedByUser?.name || 'an administrator'} (${updatedByUser?.email || 'unknown'}):</p>
      <ul>
        ${changes.map((change) => `<li>${change}</li>`).join('')}
      </ul>
      <p>Best regards,<br>Your Organization</p>
    `;

    // Fetch HR emails from environment
    const hrEmails = this.hrEmails;

    // Fetch reporting manager email
    const reportingManager = await this.orgUserModel
      .findById(user.reportingManager)
      .select('email')
      .exec();
    const reportingManagerEmail = reportingManager?.email;

    // Send emails asynchronously
    const emailPromises = [];
    if (hrEmails.length > 0) {
      emailPromises.push(
        this.mailService.sendEmail({
          to: hrEmails,
          subject: 'User Profile Updated',
          html: emailBody,
        }),
      );
    }
    if (reportingManagerEmail) {
      emailPromises.push(
        this.mailService.sendEmail({
          to: reportingManagerEmail,
          subject: 'User Profile Updated',
          html: emailBody,
        }),
      );
    }

    // Run email sending in the background
    Promise.all(emailPromises).catch((error) => {
      console.error('Failed to send update emails:', error);
    });

    return getSuccessResponse(updatedUser, HttpResponseMessage.OK);
  }

  async getUsers(query: GetOrgUsersQueryDto) {
    const {
      page = 1,
      limit = 10,
      grades,
      gradeFilter,
      designationIds,
      permissions,
      latest,
      countryIds,
      state,
      serviceIds,
      roleIds,
      teamId,
    } = query;

    const skip = (page - 1) * limit;
    const filterQuery: any = {};

    // Add search filter
    if (query.search) {
      const searchRegex = { $regex: query.search, $options: 'i' };
      const searchConditions = [{ name: searchRegex }, { email: searchRegex }];

      // Add regex search for _id as a separate condition
      filterQuery.$or = [
        { $or: searchConditions },
        {
          $expr: {
            $regexMatch: {
              input: { $toString: '$_id' },
              regex: query.search,
              options: 'i',
            },
          },
        },
      ];
    }

    if (roleIds?.length) {
      filterQuery.role = {
        $in: roleIds.map((id) => new Types.ObjectId(id)),
      };
    }

    if (query.reportingMangerId) {
      filterQuery.reportingManager = new Types.ObjectId(
        query.reportingMangerId,
      );
    }
    // Handle multiple grades filtering
    // Handle grades filtering with proper aggregation
    if (grades?.length) {
      const designationQuery = await this.designationModel.aggregate([
        {
          $match: {
            grade:
              gradeFilter === 'gt'
                ? { $gt: Math.min(...grades) }
                : gradeFilter === 'lt'
                  ? { $lt: Math.max(...grades) }
                  : { $in: grades },
          },
        },
        {
          $project: {
            _id: 1,
          },
        },
      ]);

      const designationIds = designationQuery.map((d) => d._id);
      filterQuery.designation = { $in: designationIds };
    }

    // Handle specific designations
    if (designationIds?.length) {
      filterQuery.designation = {
        $in: designationIds.map((id) => new Types.ObjectId(id)),
      };
    }

    // Add service filter
    if (serviceIds?.length) {
      filterQuery.service = {
        $in: serviceIds.map((id) => new Types.ObjectId(id)),
      };
    }

    // Add country filter
    if (countryIds?.length) {
      filterQuery.countries = {
        $in: countryIds.map((id) => new Types.ObjectId(id)),
      };
    }

    // Handle permissions filter
    if (permissions?.length) {
      filterQuery['permissions'] = { $all: permissions };
    }

    // Add state filter
    if (state) {
      filterQuery.state = { $regex: state, $options: 'i' };
    }

    // Add team filter
    if (teamId) {
      // Get all team members including the team lead
      const teamMemberIds = await this.getAllReportingTeamIds(teamId);
      if (teamMemberIds.length > 0) {
        // Include the team lead in the filter
        teamMemberIds.push(new Types.ObjectId(teamId));
        filterQuery._id = { $in: teamMemberIds };
      } else {
        filterQuery._id = teamId;
      }
    }

    // Create a base query without isDeleted filter to count all users
    const baseQueryForCounts = { ...filterQuery };

    // Add isDeleted: false to the main query to exclude deleted users from results
    filterQuery.isDeleted = { $ne: true };

    const [users, total, totalUsers, 
      activeUsers, 
      inactiveUsers, 
      deletedUsers] = await Promise.all([
      this.orgUserModel
        .find(filterQuery)
        .populate({
          path: 'profileImage',
          model: 'Attachment',
          select: 'fileUrl fileName mimeType ',
        })
        .populate('role')
        .populate('designation')
        .populate({
          path: 'reportingManager',
          model: 'OrganizationUser',
          select: 'name email',
        })
        .populate({
          path: 'reportingTeam',
          model: 'OrganizationUser',
          select: 'name email',
        })
        .populate({
          path: 'service',
          model: 'Service',
          select: 'name',
        })
        .populate({
          path: 'countries',
          model: 'Country',
          select: 'name code identifier',
        })
        .sort({ createdAt: latest ? -1 : 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.orgUserModel.countDocuments(filterQuery),
      this.orgUserModel.countDocuments(baseQueryForCounts), // Total users (including deleted)
    this.orgUserModel.countDocuments({ ...baseQueryForCounts, isActive: true, isDeleted: { $ne: true } }), // Active users
    this.orgUserModel.countDocuments({ ...baseQueryForCounts, isActive: false, isDeleted: { $ne: true } }), // Inactive users
    this.orgUserModel.countDocuments({ ...baseQueryForCounts, isDeleted: true }), // Deleted users
    ]);

    return getSuccessResponse(
      {
        users,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
        counts: {
          totalUsers,
          activeUsers,
          inactiveUsers,
          deletedUsers,
        }
      },
      HttpResponseMessage.OK,
    );
  }

  async getUserById(id: string) {
    const user = await this.orgUserModel
      .findById(id)
      .select('-password -refreshToken')
      .populate({
        path: 'profileImage',
        model: 'Attachment',
        select: 'fileUrl fileName mimeType ',
      })
      .populate({
        path: 'designation',
        select: 'name grade role',
      })
      .populate({
        path: 'role',
        select: 'name ',
      })
      .populate({
        path: 'countries',
        model: 'Country',
        select: 'name code identifier',
      })
      .populate('reportingManager', 'name email')
      .populate('reportingTeam', 'name email')
      .populate({
        path: 'service',
        model: 'Service',
        select: 'name',
      });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return getSuccessResponse(user, HttpResponseMessage.OK);
  }

  async deleteUser(id: string) {
    const user = await this.orgUserModel.findById(
      new Types.ObjectId(id),
    );
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.orgUserModel.findByIdAndUpdate(
      new Types.ObjectId(id),
      { isDeleted: true }
    );
    await this.orgUserModel.findByIdAndUpdate(user.reportingManager, {
      $pull: {
        reportingTeam: new Types.ObjectId(user.id),
      },
    });
    return getSuccessResponse(null, HttpResponseMessage.OK);
  }

  async findAvailableUserByRoleAndServiceId(
    roleName: RoleName,
    serviceId?: string,
  ): Promise<OrganizationUser> {
    const role = await this.roleModel.findOne({ name: roleName });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Build base query
    const baseQuery = {
      role: new Types.ObjectId(role.id),
      isActive: true,
    };

    // Add service filter if provided
    if (serviceId) {
      baseQuery['service'] = {
        $elemMatch: {
          $eq: new Types.ObjectId(serviceId),
        },
      };
    }

    // Aggregate to get users with their current lead counts
    const usersWithLeadCounts = await this.orgUserModel.aggregate([
      {
        $match: baseQuery,
      },
      {
        $lookup: {
          from: 'leads',
          localField: '_id',
          foreignField: 'assignedTo',
          pipeline: [
            {
              $match: {
                status: { $nin: ['COMPLETED', 'CANCELLED'] },
              },
            },
          ],
          as: 'activeLeads',
        },
      },
      {
        $project: {
          id: 1,
          _id: 1,
          name: 1,
          email: 1,
          activeLeadCount: { $size: '$activeLeads' },
        },
      },
      {
        $sort: { activeLeadCount: 1 },
      },
      {
        $limit: 1,
      },
    ]);

    if (!usersWithLeadCounts.length) {
      throw new NotFoundException(`No available ${roleName} found`);
    }

    return usersWithLeadCounts[0];
  }

  async getOrganizationTree(query: GetOrgUsersQueryDto) {
    const { countryIds, serviceIds, designationIds, roleIds } = query;

    // Build the base match stage for root users
    const rootMatchStage: any = { reportingManager: null };
    if (countryIds?.length) {
      rootMatchStage.countries = {
        $in: countryIds.map((id) => new Types.ObjectId(id)),
      };
    }
    if (serviceIds?.length) {
      rootMatchStage.service = {
        $in: serviceIds.map((id) => new Types.ObjectId(id)),
      };
    }
    if (designationIds?.length) {
      delete rootMatchStage.reportingManager;
      rootMatchStage.designation = {
        $in: designationIds.map((id) => new Types.ObjectId(id)),
      };
    }
    if (roleIds?.length) {
      delete rootMatchStage.reportingManager;
      rootMatchStage.role = {
        $in: roleIds.map((id) => new Types.ObjectId(id)),
      };
    }

    // Find root users
    const rootUsers = await this.orgUserModel
      .find(rootMatchStage)
      .populate([
        {
          path: 'role',
          model: 'Role',
          select: 'name',
        },
        {
          path: 'countries',
          model: 'Country',
          select: 'name code identifier',
        },
        {
          path: 'designation',
          model: 'Designation',
          select: 'name',
        },
      ])
      .select('-password -refreshToken')
      .lean();

    // Function to recursively build the tree
    const buildTree = async (userId: string) => {
      const user: any = await this.orgUserModel
        .findById(userId)
        .populate([
          {
            path: 'role',
            model: 'Role',
            select: 'name',
          },
          {
            path: 'countries',
            model: 'Country',
            select: 'name code identifier',
          },
          {
            path: 'designation',
            model: 'Designation',
            select: 'name',
          },
        ])
        .populate({
          path: 'children',
          select: 'name email role designation countries service',
          match: {
            ...(countryIds?.length && {
              countries: {
                $in: countryIds.map((id) => new Types.ObjectId(id)),
              },
            }),
            ...(serviceIds?.length && {
              service: { $in: serviceIds.map((id) => new Types.ObjectId(id)) },
            }),
          },
          populate: [
            { path: 'role', select: 'name' },
            { path: 'designation', select: 'name' },
            { path: 'countries', select: 'name' },
          ],
        })
        .select('-password -refreshToken')
        .lean();

      if (!user) return null;

      // Recursively build the tree for each child
      if (user.children && user.children.length > 0) {
        user.children = await Promise.all(
          user.children.map((child) => buildTree(child._id.toString())),
        );
      }

      return user;
    };

    // Build the tree for each root user
    const tree = await Promise.all(
      rootUsers.map((rootUser) => buildTree(rootUser._id.toString())),
    );

    return getSuccessResponse(tree, HttpResponseMessage.OK);
  }

  async getUsersWithReportingTeam(query: GetOrgUsersQueryDto) {
    const {
      page = 1,
      limit = 10,
      latest = true,
      search,
      countryIds,
      serviceIds,
      designationIds,
    } = query;

    // Match users who have a non-empty reportingTeam array
    const filterQuery: any = {
      reportingTeam: { $exists: true, $not: { $size: 0 } },
    };

    // Add search filter
    if (search) {
      const searchRegex = { $regex: search, $options: 'i' };
      filterQuery.$or = [
        { name: searchRegex },
        { email: searchRegex },
        {
          $expr: {
            $regexMatch: {
              input: { $toString: '$_id' },
              regex: search,
              options: 'i',
            },
          },
        },
      ];
    }

    // Add country filter
    if (countryIds?.length) {
      filterQuery.countries = {
        $in: countryIds.map((id) => new Types.ObjectId(id)),
      };
    }

    // Add service filter
    if (serviceIds?.length) {
      filterQuery.service = {
        $in: serviceIds.map((id) => new Types.ObjectId(id)),
      };
    }

    // Add designation filter
    if (designationIds?.length) {
      filterQuery.designation = {
        $in: designationIds.map((id) => new Types.ObjectId(id)),
      };
    }

    const [users, total] = await Promise.all([
      this.orgUserModel
        .find(filterQuery)
        .populate('role')
        .populate('designation')
        .populate({
          path: 'service',
          model: 'Service',
          select: 'name',
        })
        .populate({
          path: 'countries',
          model: 'Country',
          select: 'name code identifier',
        })
        .populate({
          path: 'reportingTeam',
          select: 'name email',
          match: {
            ...(countryIds?.length && {
              countries: {
                $in: countryIds.map((id) => new Types.ObjectId(id)),
              },
            }),
            ...(serviceIds?.length && {
              service: { $in: serviceIds.map((id) => new Types.ObjectId(id)) },
            }),
            ...(designationIds?.length && {
              designation: {
                $in: designationIds.map((id) => new Types.ObjectId(id)),
              },
            }),
          },
        })
        .sort({ createdAt: latest ? -1 : 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-password -refreshToken')
        .lean(),
      this.orgUserModel.countDocuments(filterQuery),
    ]);

    return getSuccessResponse(
      {
        users,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
      HttpResponseMessage.OK,
    );
  }

  async getUsersByIds(ids: string[]): Promise<any> {
    const users = await this.orgUserModel
      .find({ _id: { $in: ids } })
      .populate({
        path: 'role',
        model: 'Role',
      })
      .select('-password -refreshToken')
      .lean();
    return users;
  }

  async getAllReportingTeamIds(userId: string): Promise<Types.ObjectId[]> {
    const user = await this.orgUserModel
      .findById(userId)
      .select('reportingTeam')
      .lean();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const allIds: Types.ObjectId[] = [];
    const queue: Types.ObjectId[] = [...(user.reportingTeam || [])];

    while (queue.length > 0) {
      const currentUserId = queue.shift();
      if (currentUserId) {
        allIds.push(currentUserId);

        const currentUser = await this.orgUserModel
          .findById(currentUserId)
          .select('reportingTeam')
          .lean();

        if (currentUser?.reportingTeam?.length) {
          queue.push(...currentUser.reportingTeam);
        }
      }
    }

    return allIds;
  }
}
