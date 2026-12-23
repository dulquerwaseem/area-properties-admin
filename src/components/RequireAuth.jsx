import { Navigate } from "react-router-dom";
import { useSession } from "../lib/useSession";
import Splash from "./Splash";

export default function RequireAuth({ children }) {
  const session = useSession();

  if (session === undefined) {
    return <Splash />;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
