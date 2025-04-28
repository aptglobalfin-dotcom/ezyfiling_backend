import { DesignationName } from '../enums/designation.enum';
import { RoleName } from '../enums/role-name.enum';

export const organizationSeedData = {
  roles: [
    {
      name: RoleName.SUPER_ADMIN,
      rank: 1,
    },
    {
      name: RoleName.ADMIN,
      rank: 2,
    },
    {
      name: RoleName.SENIOR_CONSULTANT,
      rank: 3,
    },
    {
      name: RoleName.EMPLOYEE,
      rank: 4,
    },
    {
      name: RoleName.PARTNERS,
      rank: 5,
    },
  ],

  designations: [
    // Super Admin - Rank 1
    { name: DesignationName.COUNTRY_HEAD, grade: 1 },

    // Admin - Rank 2,3,4
    { name: DesignationName.SENIOR_CONSULTANT, grade: 2 },
    // { name: DesignationName.AREA_MANAGER, grade: 3 },
    // { name: DesignationName.BRANCH_MANAGER, grade: 4 },

    // Employee - Rank 5,6
    { name: DesignationName.TEAM_LEAD, grade: 3 },
    // { name: DesignationName.SALES_EXECUTIVE, grade: 6 },

    // Analytics - Rank 7
    // { name: DesignationName.DATA_ANALYST, grade: 7 },

    // Partners - Rank 8
    // { name: DesignationName.CHANNEL_PARTNER, grade: 8 },

    { name: DesignationName.PARTNERS, grade: Number.MAX_SAFE_INTEGER },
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
