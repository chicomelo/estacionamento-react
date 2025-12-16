import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useAuthStore((s) => s.user);
  const loc = useLocation();
  if (!user)
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(loc.pathname)}`}
        replace
      />
    );
  return <>{children}</>;
}
