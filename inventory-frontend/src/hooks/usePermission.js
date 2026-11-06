import { useCallback } from "react";
import { useSelector } from "react-redux";

export default function usePermission() {
  const user = useSelector((state) => state.auth.user);
  const roles = user?.roles || [];
  const permissions = user?.permissions || [];

  const can = useCallback(
    (permission) => {
      if (!permission) return true;
      if (roles.includes("admin")) return true;
      return permissions.includes(permission);
    },
    [permissions, roles],
  );

  const canAny = useCallback(
    (required = []) => {
      if (!required.length) return true;
      return required.some((permission) => can(permission));
    },
    [can],
  );

  return { can, canAny, roles, permissions, user };
}
