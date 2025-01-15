import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrganizationUser } from '../schemas/organization-user.schema';
import { Designation } from '../schemas/designation.schema';
import { Role } from '../schemas/role.schema';
import { Model } from 'mongoose';
// import { CreateOrgUserDto } from './dto/create-org-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { organizationSeedData } from '../seed/data';
import { hashPassword } from '../../../utils/password/hash-password';
import { HttpResponseMessage } from '../../../common/enums/http-response-message';
import { getSuccessResponse } from '../../../utils/response/success.response';
import { Permission } from '../enums/permissions.enum';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { CreateDesignationDto } from '../dto/create-designation.dto';
import { Country } from '../enums/countries.enums';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectModel(OrganizationUser.name)
    private readonly orgUserModel: Model<OrganizationUser>,
    @InjectModel(Role.name)
    private readonly roleModel: Model<Role>,
    @InjectModel(Designation.name)
    private readonly designationModel: Model<Designation>,
  ) {}

  getPermissions() {
    return getSuccessResponse(
      Object.values(Permission),
      HttpResponseMessage.OK,
    );
  }

  async getRoles() {
    const roles = await this.roleModel.find().lean();
    return getSuccessResponse(roles, HttpResponseMessage.OK);
  }

  async getDesignations() {
    const designations = await this.designationModel
      .find()
      .sort({ rank: 1 })
      .lean();
    return getSuccessResponse(designations, HttpResponseMessage.OK);
  }

  async createDesignation(createDesignationDto: CreateDesignationDto) {
    try {
      const designation =
        await this.designationModel.create(createDesignationDto);
      return getSuccessResponse(designation, HttpResponseMessage.CREATED);
    } catch (error) {
      if (error.code === 11000) {
        // MongoDB duplicate key error code
        throw new ConflictException(
          'Designation with this name already exists',
        );
      }
      throw error;
    }
  }

  async updateRole(id: string, updateRoleDto: UpdateRoleDto) {
    const role = await this.roleModel.findByIdAndUpdate(id, updateRoleDto, {
      new: true,
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return getSuccessResponse(role, HttpResponseMessage.OK);
  }

  // async createUser(createOrgUserDto: CreateOrgUserDto) {
  //   const hashedPassword = await hashPassword(createOrgUserDto.password);

  //   const role = await this.roleModel.findById(createOrgUserDto.roleId);
  //   if (!role) {
  //     throw new NotFoundException('Role not found');
  //   }

  //   const designation = await this.designationModel.findById(
  //     createOrgUserDto.designationId,
  //   );
  //   if (!designation) {
  //     throw new NotFoundException('Designation not found');
  //   }

  //   const user = await this.orgUserModel.create({
  //     ...createOrgUserDto,
  //     password: hashedPassword,
  //   });

  //   return getSuccessResponse(user, HttpResponseMessage.CREATED);
  // }

  async seedOrganizationData() {
    const roles = await this.seedRoles();
    const designations = await this.seedDesignations();
    const superAdmin = await this.seedSuperAdmin(roles[0], designations[0]);

    return {
      message: 'Organization data seeded successfully',
      roles,
      designations,
      superAdmin,
    };
  }

  private async seedRoles() {
    const bulkOps = organizationSeedData.roles.map((role) => ({
      updateOne: {
        filter: { name: role.name },
        update: { $set: { name: role.name } },
        upsert: true,
      },
    }));

    await this.roleModel.bulkWrite(bulkOps);
    return this.roleModel.find();
  }

  private async seedDesignations() {
    const bulkOps = organizationSeedData.designations.map((designation) => ({
      updateOne: {
        filter: { name: designation.name },
        update: {
          $set: designation,
        },
        upsert: true,
      },
    }));

    await this.designationModel.bulkWrite(bulkOps);
    return this.designationModel.find().sort({ rank: 1 });
  }

  private async seedSuperAdmin(
    superAdminRole: Role,
    countryHeadDesignation: Designation,
  ) {
    const { password, ...superAdminData } = organizationSeedData.superAdmin;
    const hashedPassword = await hashPassword(password);

    const superAdmin = await this.orgUserModel.findOneAndUpdate(
      { email: superAdminData.email },
      {
        ...superAdminData,
        country: Object.values(Country),
        password: hashedPassword,
        role: superAdminRole._id,
        designation: countryHeadDesignation._id,
        permissions: Object.values(Permission),
      },
      { upsert: true, new: true },
    );

    return superAdmin;
  }
}
