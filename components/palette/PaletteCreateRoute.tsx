"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Sidebar, { type ActiveView } from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import CreatePaletteView from "@/components/dashboard/CreatePaletteView";
import type { SerializedCollection } from "@/components/dashboard/types";

interface PaletteCreateRouteProps {
  collections: SerializedCollection[];
}

export default function PaletteCreateRoute({ collections }: PaletteCreateRouteProps) {
  const router = useRouter();

  const handleSidebarViewChange = (view: ActiveView) => {
    if (view === "create") {
      return;
    }

    router.push("/dashboard");
  };

  return (
    <>
      <Sidebar
        activeView="create"
        setActiveView={handleSidebarViewChange}
      />
      <div className="flex-1 flex flex-col md:ml-[220px] overflow-hidden w-full relative">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto w-full overflow-x-hidden">
          <CreatePaletteView
            collections={collections}
            onBack={() => router.push("/dashboard")}
            onSuccess={() => router.push("/dashboard")}
          />
        </main>
      </div>
    </>
  );
}
