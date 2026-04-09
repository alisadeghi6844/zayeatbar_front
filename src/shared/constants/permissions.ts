import { Permission, Role } from '@/types';

// Role-Permission mapping
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.ADMIN]: [
    Permission.PRODUCT_CREATE,
    Permission.PRODUCT_UPDATE,
    Permission.PRODUCT_DELETE,
    Permission.PRODUCT_VIEW,
    Permission.ORDER_VIEW,
    Permission.ORDER_MANAGE,
    Permission.USER_MANAGE,
    Permission.ADMIN_ACCESS,
  ],
  [Role.SELLER]: [
    Permission.PRODUCT_CREATE,
    Permission.PRODUCT_UPDATE,
    Permission.PRODUCT_DELETE,
    Permission.PRODUCT_VIEW,
    Permission.ORDER_VIEW,
  ],
  [Role.USER]: [Permission.PRODUCT_VIEW, Permission.ORDER_VIEW],
};

export const getPermissionsForRole = (role: Role): Permission[] => {
  return ROLE_PERMISSIONS[role] || [];
};

export const hasPermission = (userRole: Role, permission: Permission): boolean => {
  const permissions = getPermissionsForRole(userRole);
  return permissions.includes(permission);
};
