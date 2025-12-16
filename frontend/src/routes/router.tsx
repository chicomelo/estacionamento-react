import { createBrowserRouter } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import VagasPage from "@/pages/VagasPage";
import CarrosPage from "@/pages/CarrosPage";
import AlocacoesPage from "@/pages/AlocacoesPage";
import ProtectedRoute from "./ProtectedRoute";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import DashboardHome from "@/pages/DashboardHome";
import Relatorio from "@/pages/Relatorio";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardHome /> },
      { path: "dashboard", element: <DashboardHome /> },
      { path: "vagas", element: <VagasPage /> },
      { path: "carros", element: <CarrosPage /> },
      { path: "alocacoes", element: <AlocacoesPage /> },
      { path: "relatorio", element: <Relatorio /> },
    ],
  },
]);
