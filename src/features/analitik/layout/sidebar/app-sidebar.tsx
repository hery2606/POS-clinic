import * as React from "react";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useAuthContext } from "@/features/auth/context/auth-context";
import { ROUTES } from "@/routes/routeConfig";
import {
  BarChart3,
  SettingsIcon,
  HeartHandshakeIcon,
  Users,
  NotebookTabs,
  NotebookTextIcon,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { billingPosService } from "@/features/kasir/services/billing.pos.service";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuthContext();

  const { data: outstandingResponse } = useQuery({
    queryKey: ["outstandingInvoices"],
    queryFn: () => billingPosService.getOutstandingInvoices(),
    staleTime: 5 * 60 * 1000,
  });

  const pendingCount = outstandingResponse?.data?.length || 0;

  const navMain = [
    {
      title: "Dashboard",
      url: ROUTES.ADMIN.DASHBOARD,
      icon: <BarChart3 className="h-5 w-5" />,
    },
    {
      title: "Pasien",
      url: ROUTES.ADMIN.PASIEN,
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: "Riwayat Transaksi",
      url: ROUTES.ADMIN.TRANSAKSI,
      icon: <NotebookTabs className="h-5 w-5" />,
    },
    {
      title: "Laporan",
      url: ROUTES.ADMIN.LAPORAN,
      icon: <NotebookTextIcon className="h-5 w-5" />,
      badge: pendingCount,
    },
    {
      title: "Pengaturan",
      url: ROUTES.ADMIN.SETTINGS,
      icon: <SettingsIcon className="h-5 w-5" />,
    },
  ];

  return (
    <>
      {/* Sidebar Container */}
      <Sidebar
        collapsible="icon"
        className="border-r-0 bg-[#0D1A23]"
        {...props}
      >
        {/* HEADER */}
        <SidebarHeader className="bg-[#0D1A23] border-b-2 border-[#1A2632] pt-8 pb-4 relative group/header flex flex-col gap-4">
          <div className="flex items-center group-data-[collapsible=icon]:justify-center gap-3 px-2 group-data-[collapsible=icon]:px-0">
            {/* Logo Circular dengan Teal */}
            <div className="flex items-center justify-center bg-[#1B9C90] text-white rounded-xl h-10 w-10 shrink-0 shadow-md shadow-[#1B9C90]/10">
              <HeartHandshakeIcon className="h-6 w-6" />
            </div>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden min-w-0">
              <span className="text-base font-bold text-white tracking-tight leading-tight">
                Smart Clinic
              </span>
              <span className="text-xs text-[#1B9C90] font-medium tracking-tight">
                ANALITIK DASHBOARD
              </span>
            </div>
          </div>
          
          {/* Sidebar Trigger Explicit for collapsing/expanding, always visible */}
          <div className="flex justify-center w-full px-2 group-data-[collapsible=icon]:px-0">
            <SidebarTrigger className="w-full group-data-[collapsible=icon]:w-8 text-slate-400 hover:text-white hover:bg-white/10 border border-slate-700/50" />
          </div>
        </SidebarHeader>

        {/* CONTENT */}
        <SidebarContent className="bg-[#0D1A23] px-0 py-3">
          <div className="px-3 mb-2 flex justify-center group-data-[collapsible=icon]:px-0">
            <span className="text-[10px] font-bold text-[#29B5A8] tracking-widest uppercase group-data-[collapsible=icon]:hidden">
              Menu Analitik
            </span>
          </div>
          <NavMain items={navMain} />
        </SidebarContent>

        {/* FOOTER */}
        <SidebarFooter className="bg-[#0D1A23] p-4 border-t border-[#1A2632]">
          <div className="bg-[#1A2632]/50 rounded-lg border border-[#1A2632] overflow-hidden">
            <NavUser
              user={{
                name: user?.name || "Analitik",
                email: user?.email || "analitik@klinik.com",
                avatar: "/avatars/default.jpg",
              }}
            />
          </div>
        </SidebarFooter>

        <SidebarRail className="hover:bg-white/5" />
      </Sidebar>
    </>
  );
}
