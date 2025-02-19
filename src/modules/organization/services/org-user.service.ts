import {
  ConflictException,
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
@Injectable()
export class OrganizationUserService {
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
  ) {}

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

      const user = await this.orgUserModel.create({
        ...createOrgUserDto,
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
      await this.orgUserModel.findByIdAndUpdate(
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

      // Send credentials email
      await this.mailService.sendUserCredentials(
        user.email,
        user.name,
        user.email,
        password,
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

  async updateUserStatus(id: string, { isActive }: UpdateUserStatusDto) {
    const user = await this.orgUserModel.findById(id).populate('role');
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

    const [users, total] = await Promise.all([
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

  // async getUsersByRole(roleId: string) {
  //   const users = await this.orgUserModel
  //     .find({ role: roleId })
  //     .populate('role')
  //     .populate('designation')
  //     .populate('reportingManager')
  //     .select('-password -refreshToken')
  //     .lean();

  //   return getSuccessResponse(users, HttpResponseMessage.OK);
  // }

  // async getUsersByDesignation(designationId: string) {
  //   const users = await this.orgUserModel
  //     .find({ designation: designationId })
  //     .populate('role')
  //     .populate('designation')
  //     .populate('reportingManager')
  //     .select('-password -refreshToken')
  //     .lean();

  //   return getSuccessResponse(users, HttpResponseMessage.OK);
  // }

  async deleteUser(id: string) {
    const user = await this.orgUserModel.findByIdAndDelete(
      new Types.ObjectId(id),
    );
    if (!user) {
      throw new NotFoundException('User not found');
    }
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

  // async getOrganizationTree(query: GetOrgUsersQueryDto) {
  //   // First, get all users with their reportingManager
  //   const allUsers = await this.orgUserModel.aggregate([
  //     {
  //       $lookup: {
  //         from: 'roles',
  //         localField: 'role',
  //         foreignField: '_id',
  //         as: 'roleData',
  //       },
  //     },
  //     {
  //       $lookup: {
  //         from: 'designations',
  //         localField: 'designation',
  //         foreignField: '_id',
  //         as: 'designationData',
  //       },
  //     },
  //     {
  //       $addFields: {
  //         role: { $arrayElemAt: ['$roleData', 0] },
  //         designation: { $arrayElemAt: ['$designationData', 0] },
  //       },
  //     },
  //     {
  //       $project: {
  //         _id: 1,
  //         name: 1,
  //         email: 1,
  //         role: 1,
  //         designation: 1,
  //         reportingManager: 1,
  //       },
  //     },
  //   ]);

  //   // Create a map of users by their ID
  //   const userMap = new Map();
  //   allUsers.forEach((user) => {
  //     userMap.set(user._id.toString(), { ...user, children: [] });
  //   });

  //   // Build the tree structure
  //   const tree = [];
  //   userMap.forEach((user) => {
  //     if (!user.reportingManager) {
  //       tree.push(user);
  //     } else {
  //       const parent = userMap.get(user.reportingManager.toString());
  //       if (parent) {
  //         parent.children.push(user);
  //       }
  //     }
  //   });

  //   // Recursive function to print the tree
  //   const printTree = (node, depth = 0) => {
  //     console.log(' '.repeat(depth * 2) + node.name);
  //     node.children.forEach((child) => printTree(child, depth + 1));
  //   };

  //   // Print the tree structure
  //   tree.forEach((root) => printTree(root));

  //   return getSuccessResponse(tree, HttpResponseMessage.OK);
  // }
}
