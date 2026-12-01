import React from 'react';
import { useSelector } from 'react-redux';
import AccessDeniedView from './AccessDeniedView';

/**
 * Normalizes legacy ('user', 'admin', 'superadmin') and enterprise
 * ('CITIZEN', 'SECTOR_ADMIN', 'SUPER_ADMIN') role names for RBAC matching.
 */
export function normalizeFrontendRole(role) {
  const raw = String(role || '').trim().toUpperCase();
  if (raw === 'SUPER_ADMIN' || raw === 'SUPERADMIN') return 'SUPER_ADMIN';
  if (raw === 'SECTOR_ADMIN' || raw === 'ADMIN') return 'SECTOR_ADMIN';
  if (raw === 'CITIZEN' || raw === 'USER') return 'CITIZEN';
  return '';
}

export function useRBAC(permittedRoles = []) {
  const { currentUser } = useSelector((state) => state.user);
  const normalizedUserRole = normalizeFrontendRole(currentUser?.role);
  const normalizedAllowed = permittedRoles.map(normalizeFrontendRole).filter(Boolean);

  const isAuthenticated = Boolean(currentUser);
  const isAuthorized =
    isAuthenticated &&
    (normalizedAllowed.length === 0 || normalizedAllowed.includes(normalizedUserRole));

  return {
    user: currentUser,
    role: normalizedUserRole,
    isAuthenticated,
    isAuthorized,
    isSuperAdmin: normalizedUserRole === 'SUPER_ADMIN',
    isSectorAdmin: normalizedUserRole === 'SECTOR_ADMIN',
  };
}

/**
 * Higher-Order Component for Role-Based Access Control (RBAC) UI Protection.
 */
export const withRBAC = (WrappedComponent, permittedRoles = []) => {
  const GuardedComponent = (props) => {
    const { isAuthorized } = useRBAC(permittedRoles);

    if (!isAuthorized) {
      return <AccessDeniedView requiredRoles={permittedRoles} />;
    }

    return <WrappedComponent {...props} />;
  };

  GuardedComponent.displayName = `withRBAC(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return GuardedComponent;
};

export default withRBAC;
