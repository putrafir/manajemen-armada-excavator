"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { TelemetryProvider } from "@/context/TelemetryContext";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  if (isLoginPage) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <TelemetryProvider>
      <SidebarProvider className="[--app-wrapper-max-width:80rem]">
        <Sidebar />
        <SidebarInset>
          <Header />
          <div className="mx-auto flex w-full max-w-(--app-wrapper-max-width) flex-1 flex-col p-4 md:p-6">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TelemetryProvider>
  );
}
