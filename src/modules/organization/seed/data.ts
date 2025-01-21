import { DesignationName } from '../enums/designation.enum';
import { Permission } from '../enums/permissions.enum';
import { RoleName } from '../enums/role-name.enum';

export const organizationSeedData = {
  roles: [
    {
      name: RoleName.SUPER_ADMIN,
      permissions: Object.values(Permission),
    },
    {
      name: RoleName.ADMIN,
      // permissions: [
      //   Permission.CHAT,
      //   Permission.FILE,
      //   Permission.CALL,
      //   Permission.NEW_LEADS,
      //   Permission.REVIEW,
      // ],
    },
    {
      name: RoleName.EMPLOYEE,
      // permissions: [Permission.CHAT, Permission.FILE, Permission.CALL],
    },
    // {
    //   name: RoleName.ANALYTICS,
    //   // permissions: [Permission.CHAT, Permission.FILE, Permission.REVIEW],
    // },
    {
      name: RoleName.PARTNERS,
      // permissions: [Permission.CHAT, Permission.FILE, Permission.NEW_LEADS],
    },
    {
      name: RoleName.SENIOR_CONSULTANT,
    },
  ],

  designations: [
    // Super Admin - Rank 1
    { name: DesignationName.COUNTRY_HEAD, grade: 1 },

    // Admin - Rank 2,3,4
    { name: DesignationName.REGIONAL_MANAGER, grade: 2 },
    { name: DesignationName.AREA_MANAGER, grade: 3 },
    { name: DesignationName.BRANCH_MANAGER, grade: 4 },

    // Employee - Rank 5,6
    { name: DesignationName.TEAM_LEAD, grade: 5 },
    { name: DesignationName.SALES_EXECUTIVE, grade: 6 },

    // Analytics - Rank 7
    { name: DesignationName.DATA_ANALYST, grade: 7 },

    // Partners - Rank 8
    { name: DesignationName.CHANNEL_PARTNER, grade: 8 },
  ],

  superAdmin: {
    name: 'Super Admin',
    email: 'superadmin@fincorp.com',
    password: 'superadmin@123',
    country: 'India',
    state: 'Maharashtra',
    location: 'Mumbai',
    phone: '+91-9999999999',
  },
};
