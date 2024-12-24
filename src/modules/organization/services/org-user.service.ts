import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { OrganizationUser } from '../schemas/organization-user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { getSuccessResponse } from '../../../utils/response/success.response';
import { HttpResponseMessage } from '../../../common/enums/http-response-message';
import { Role } from '../schemas/role.schema';
import { Designation } from '../schemas/designation.schema';
import { CreateOrgUserDto } from '../dto/create-org-user.dto';
@Injectable()
export class OrganizationUserService {
  constructor(
    @InjectModel(OrganizationUser.name)
    private readonly orgUserModel: Model<OrganizationUser>,
    @InjectModel(Role.name)
    private readonly roleModel: Model<Role>,
    @InjectModel(Designation.name)
    private readonly designationModel: Model<Designation>,
  ) {}

  async createUser(createOrgUserDto: CreateOrgUserDto) {
    try {
      const hashedPassword = await bcrypt.hash(createOrgUserDto.password, 10);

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
        password: hashedPassword,
        permissions: createOrgUserDto.permissions || [],
      });
      delete user.password;

      return getSuccessResponse(user, HttpResponseMessage.CREATED);
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('User with this email already exists');
      }
      throw error;
    }
  }

  async getUsers() {
    const users = await this.orgUserModel
      .find()
      .populate('roleId')
      .populate('designationId')
      .populate('reportingManagerId')
      .select('-password -refreshToken')
      .lean();

    return getSuccessResponse(users, HttpResponseMessage.OK);
  }

  async getUserById(id: string) {
    const user = await this.orgUserModel
      .findById(id)
      .select('-password -refreshToken')
      .populate({
        path: 'designationId',
        select: 'name grade roleId',
      })
      .populate({
        path: 'roleId',
        select: 'name ',
      })
      .populate('reportingManagerId', 'name email')
      .populate('reportingTeamIds', 'name email');

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return getSuccessResponse(user, HttpResponseMessage.OK);
  }

  async getUsersByRole(roleId: string) {
    const users = await this.orgUserModel
      .find({ roleId })
      .populate('roleId')
      .populate('designationId')
      .populate('reportingManagerId')
      .select('-password -refreshToken')
      .lean();

    return getSuccessResponse(users, HttpResponseMessage.OK);
  }

  async getUsersByDesignation(designationId: string) {
    const users = await this.orgUserModel
      .find({ designationId })
      .populate('roleId')
      .populate('designationId')
      .populate('reportingManagerId')
      .select('-password -refreshToken')
      .lean();

    return getSuccessResponse(users, HttpResponseMessage.OK);
  }
}
