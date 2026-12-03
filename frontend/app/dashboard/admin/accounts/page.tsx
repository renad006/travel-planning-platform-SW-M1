import AccountsManager from "@/features/admin-accounts/components/AccountsManager";

export default function AdminAccountsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-8 text-3xl font-bold text-brand-navy">Accounts</h1>
      <AccountsManager />
    </div>
  );
}