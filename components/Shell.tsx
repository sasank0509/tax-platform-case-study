"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "./SessionProvider";
import { Role } from "@/lib/types";

const ROLE_LABEL: Record<Role, string> = {
  client: "Client",
  business_owner: "Business Owner",
  preparer: "Preparer",
  reviewer: "Reviewer",
  admin: "Firm Admin",
  seasonal_staff: "Seasonal Staff",
};

const STAFF_ROLES: Role[] = ["preparer", "reviewer", "admin", "seasonal_staff"];

export function Shell({ children }: { children: React.ReactNode }) {
  const { user, activeRole, switchRole, logout } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login" || !user || !activeRole) {
    return <main className="min-h-screen">{children}</main>;
  }

  const isStaffView = STAFF_ROLES.includes(activeRole);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-ledger-line bg-ledger-paper sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-8">
            <Link href={isStaffView ? "/dashboard" : `/returns/${user.id === "u_client_kim" ? "ret_kim_2025" : "ret_new_client_2025"}`} className="font-display text-xl font-semibold tracking-tight text-ledger-navy">
              Ledger
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm">
              {isStaffView && (
                <>
                  <Link href="/dashboard" className={navCls(pathname === "/dashboard")}>
                    Dashboard
                  </Link>
                  <Link href="/returns" className={navCls(pathname === "/returns")}>
                    All Returns
                  </Link>
                </>
              )}
              {!isStaffView && (
                <Link
                  href={`/returns/${user.id === "u_client_kim" ? "ret_kim_2025" : "ret_new_client_2025"}`}
                  className={navCls(pathname.startsWith("/returns"))}
                >
                  My Return
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user.roles.length > 1 && (
              <div className="flex items-center gap-1 bg-ledger-paperDim rounded-full p-1 text-xs">
                {user.roles.map((r) => (
                  <button
                    key={r}
                    onClick={() => switchRole(r)}
                    className={`px-3 py-1 rounded-full transition-colors focus-ring ${
                      activeRole === r ? "bg-ledger-navy text-ledger-paper" : "text-ledger-inkSoft hover:text-ledger-ink"
                    }`}
                  >
                    {ROLE_LABEL[r]}
                  </button>
                ))}
              </div>
            )}
            {user.roles.length <= 1 && (
              <span className="text-xs uppercase tracking-wide text-ledger-inkSoft">{ROLE_LABEL[activeRole]}</span>
            )}
            <div className="w-8 h-8 rounded-full bg-ledger-navy text-ledger-paper flex items-center justify-center text-xs font-medium">
              {user.avatarInitials}
            </div>
            <button
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="text-xs text-ledger-inkSoft hover:text-stamp focus-ring"
            >
              Switch user
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

function navCls(active: boolean) {
  return `pb-1 border-b-2 transition-colors ${
    active ? "border-stamp text-ledger-ink font-medium" : "border-transparent text-ledger-inkSoft hover:text-ledger-ink"
  }`;
}
