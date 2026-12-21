"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  LuFileCode2,
  LuKeyRound,
  LuLayers,
  LuLoaderCircle,
  LuShield,
  LuUserCog,
} from "react-icons/lu";
import type { RbacDashboardData } from "@/features/rbac/services/rbac-admin.service";
import type { RbacTabKey } from "@/features/rbac/schemas/rbac.schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { GroupsTab } from "@/features/rbac/components/groups-tab";
import { RolesTab } from "@/features/rbac/components/roles-tab";
import { PermissionsTab } from "@/features/rbac/components/permissions-tab";
import { UserAccessTab } from "@/features/rbac/components/user-access-tab";
import { PagesTab } from "@/features/rbac/components/pages-tab";
import { RbacTableSkeleton } from "@/features/rbac/components/rbac-table-skeleton";

interface RbacDashboardProps {
  data: RbacDashboardData;
  currentUserId: string;
  searchParams: Record<string, string | string[] | undefined>;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

const TABS: { id: RbacTabKey; label: string; icon: typeof LuLayers }[] = [
  { id: "groups", label: "Groups", icon: LuLayers },
  { id: "roles", label: "Roles", icon: LuShield },
  { id: "permissions", label: "Permissions", icon: LuKeyRound },
  { id: "users", label: "User Access", icon: LuUserCog },
  { id: "pages", label: "Pages", icon: LuFileCode2 },
];

export function RbacDashboard({
  data,
  currentUserId,
  searchParams,
  canCreate,
  canUpdate,
  canDelete,
}: RbacDashboardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingTab, setPendingTab] = useState<RbacTabKey | null>(null);

  function handleTabChange(nextTab: string) {
    setPendingTab(nextTab as RbacTabKey);
    startTransition(() => {
      router.replace(`/admin/rbac?tab=${encodeURIComponent(nextTab)}`, {
        scroll: false,
      });
    });
  }

  return (
    <Tabs
      value={data.activeTab}
      onValueChange={handleTabChange}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList
          aria-label="RBAC management sections"
          className="h-auto group-data-horizontal/tabs:h-auto w-full flex-wrap justify-start gap-2 rounded-xl border bg-card p-2 shadow-xs sm:w-fit"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const count = data.counts[tab.id];
            const isActive = data.activeTab === tab.id;
            const isTabLoading = isPending && pendingTab === tab.id;
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="inline-flex h-auto flex-none items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-semibold text-foreground/80 transition-all hover:bg-accent hover:text-accent-foreground data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm dark:data-active:bg-primary dark:data-active:text-primary-foreground"
              >
                {isTabLoading ? (
                  <LuLoaderCircle
                    className="h-4 w-4 shrink-0 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{tab.label}</span>
                <Badge
                  variant="secondary"
                  className={
                    isActive
                      ? "ml-0.5 border-transparent bg-primary-foreground/20 px-2 py-0.5 text-xs font-semibold text-primary-foreground"
                      : "ml-0.5 border-transparent bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary"
                  }
                >
                  {count}
                </Badge>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </div>

      <div aria-busy={isPending} aria-live="polite">
        {isPending ? (
          <RbacTableSkeleton />
        ) : (
          <>
            <TabsContent value="groups" className="mt-0">
        <GroupsTab
          groups={data.groups}
          roles={data.lookups.roles}
          pagination={data.pagination}
          searchParams={searchParams}
          canCreate={canCreate}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </TabsContent>

      <TabsContent value="roles" className="mt-0">
        <RolesTab
          roles={data.roles}
          permissions={data.lookups.permissions}
          groups={data.lookups.groups}
          pagination={data.pagination}
          searchParams={searchParams}
          canCreate={canCreate}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </TabsContent>

      <TabsContent value="permissions" className="mt-0">
        <PermissionsTab
          permissions={data.permissions}
          modules={data.lookups.modules}
          pagination={data.pagination}
          searchParams={searchParams}
          canCreate={canCreate}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </TabsContent>

      <TabsContent value="users" className="mt-0">
        <UserAccessTab
          users={data.users}
          currentUserId={currentUserId}
          roles={data.lookups.roles}
          groups={data.lookups.groups}
          pagination={data.pagination}
          searchParams={searchParams}
          canCreate={canCreate}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </TabsContent>

      <TabsContent value="pages" className="mt-0">
        <PagesTab
          pages={data.pages}
          allPages={data.lookups.pages}
          roles={data.lookups.roles}
          permissions={data.lookups.permissions}
          pagination={data.pagination}
          searchParams={searchParams}
          canCreate={canCreate}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
            </TabsContent>
          </>
        )}
      </div>
    </Tabs>
  );
}
