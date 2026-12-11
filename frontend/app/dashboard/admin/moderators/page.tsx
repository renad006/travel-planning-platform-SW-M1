import CreateModeratorForm from "@/features/admin-providers/components/CreateModeratorForm";

export default function AdminModeratorsPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-2 text-3xl font-bold text-brand-navy">Create moderator</h1>
      <p className="mb-8 text-brand-coffee">
        Create an airline or hotel moderator linked to exactly one provider. A
        temporary password is generated and shown once.
      </p>
      <CreateModeratorForm />
    </div>
  );
}