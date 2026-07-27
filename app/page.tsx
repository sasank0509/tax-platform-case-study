"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/SessionProvider";

const STAFF_ROLES = ["preparer", "reviewer", "admin", "seasonal_staff"];

export default function RootPage() {
  const { user, activeRole } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!user || !activeRole) {
      router.replace("/login");
    } else if (STAFF_ROLES.includes(activeRole)) {
      router.replace("/dashboard");
    } else if (user.id === "u_client_kim") {
      router.replace("/returns/ret_kim_2025");
    } else {
      router.replace("/onboarding");
    }
  }, [user, activeRole, router]);

  return <div className="min-h-screen" />;
}
