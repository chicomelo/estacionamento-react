"use client";

import {
  SquareDashedBottom,
  CarFront,
  Panda,
  ParkingMeter,
  LayoutDashboard,
  BarChart3,
} from "lucide-react";
import * as React from "react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/store/auth.store";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Vagas", url: "/vagas", icon: SquareDashedBottom },
  { title: "Carros", url: "/carros", icon: CarFront },
  { title: "Alocações", url: "/alocacoes", icon: ParkingMeter },
  { title: "Relatório", url: "/relatorio", icon: BarChart3 },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher
          teams={[
            {
              name: "Panda Estacionamento",
              logo: Panda,
              plan: "Painel",
            },
          ]}
          href="/dashboard"
        />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        {user ? (
          <NavUser
            user={{
              name: user.name,
              email: user.email,
              avatar: "",
              onLogout: logout,
            }}
          />
        ) : null}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
