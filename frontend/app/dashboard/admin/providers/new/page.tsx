import CreateProviderForms from "@/features/admin-providers/components/CreateProviderForms";

export default function AdminCreateProviderPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-2 text-3xl font-bold text-brand-navy">Create airline or hotel</h1>
      <p className="mb-8 text-brand-coffee">
        Create a provider first, then create a moderator linked to it.
      </p>
      <CreateProviderForms />
    </div>
  );
}