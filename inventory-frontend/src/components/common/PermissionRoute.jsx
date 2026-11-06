import { Navigate, Outlet } from "react-router-dom";
import usePermission from "../../hooks/usePermission";

function PermissionRoute({ any = [] }) {
  const { canAny } = usePermission();

  if (!canAny(any)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default PermissionRoute;
