import { usePermission } from '@/hooks/use-permission';
import type { Permission, Role } from '@/types';
import type React from 'react';

interface PermissionGuardProps {
  children: React.ReactNode;
  permission?: Permission;
  role?: Role;
  roles?: Role[];
  fallback?: React.ReactNode;
  requireAll?: boolean; // For multiple permissions/roles
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  permission,
  role,
  roles,
  fallback = null,
  requireAll = false,
}) => {
  const { checkPermission, checkRole, checkAnyRole } = usePermission();

  // Check single permission
  if (permission && !checkPermission(permission)) {
    return <>{fallback}</>;
  }

  // Check single role
  if (role && !checkRole(role)) {
    return <>{fallback}</>;
  }

  // Check multiple roles
  if (roles && roles.length > 0) {
    const hasAccess = requireAll ? roles.every((r) => checkRole(r)) : checkAnyRole(roles);

    if (!hasAccess) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
};

// HOC version for class components or more complex scenarios
export const withPermission = <P extends object>(
  Component: React.ComponentType<P>,
  permission?: Permission,
  role?: Role,
  roles?: Role[],
  fallback?: React.ReactNode
) => {
  return (props: P) => (
    <PermissionGuard permission={permission} role={role} roles={roles} fallback={fallback}>
      <Component {...props} />
    </PermissionGuard>
  );
};
