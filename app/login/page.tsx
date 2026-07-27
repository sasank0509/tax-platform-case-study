"use client";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/SessionProvider";
import { users } from "@/lib/mockData";

const DESCRIPTIONS: Record<string, string> = {
  u_client_kim: "Existing client, mid-return, one open question waiting on her.",
  u_biz_ortega: "Business owner filing for an LLC — try the entity-type framing.",
  u_prep_singh: "Preparer who ALSO has a personal return in the system — has two roles.",
  u_rev_chen: "Reviewer — sees what's blocked on their review across the firm.",
  u_admin_lopez: "Firm admin — oversees staff workload, not individual line items.",
  u_staff_park: "Seasonal staff — narrower dashboard, fewer assigned returns.",
};

export default function LoginPage() {
  const { loginAs } = useSession();
  const router = useRouter();

  const go = (id: string) => {
    loginAs(id);
    const staff = ["u_prep_singh", "u_rev_chen", "u_admin_lopez", "u_staff_park"];
    if (id === "u_client_kim") router.push("/returns/ret_kim_2025");
    else if (staff.includes(id)) router.push("/dashboard");
    else router.push("/onboarding");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ledger-paper px-6">
      <div className="max-w-2xl w-full">
        <div className="mb-10 text-center">
          <div className="font-display text-3xl font-semibold text-ledger-navy mb-2">Ledger</div>
          <p className="text-ledger-inkSoft">
            Case-study prototype — pick a demo login to see the same product from a different seat.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {users.map((u) => (
            <button
              key={u.id}
              onClick={() => go(u.id)}
              className="text-left p-4 rounded-lg border border-ledger-line bg-white hover:border-ledger-navy hover:shadow-sm transition-all focus-ring"
            >
              <div className="flex items-center gap-3 mb-1.5">
                <div className="w-8 h-8 rounded-full bg-ledger-navy text-ledger-paper flex items-center justify-center text-xs font-medium shrink-0">
                  {u.avatarInitials}
                </div>
                <div>
                  <div className="font-medium text-sm">{u.name}</div>
                  <div className="text-xs text-ledger-inkSoft">{u.title}</div>
                </div>
              </div>
              <p className="text-xs text-ledger-inkSoft mt-2">{DESCRIPTIONS[u.id]}</p>
            </button>
          ))}
        </div>
        <p className="text-center text-xs text-ledger-inkSoft mt-8">
          No real auth here — this is a mocked login for demo purposes only.
        </p>
      </div>
    </div>
  );
}
