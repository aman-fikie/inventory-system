import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { fetchCurrentUser, setAuthChecked } from "../../features/auth/authSlice";

function ProtectedRoute() {
  const dispatch = useDispatch();
  const { isAuthenticated, authChecked, token } = useSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    if (authChecked) return;

    if (token) {
      dispatch(fetchCurrentUser());
      return;
    }

    dispatch(setAuthChecked());
  }, [authChecked, dispatch, token]);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ice">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-quantum border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
