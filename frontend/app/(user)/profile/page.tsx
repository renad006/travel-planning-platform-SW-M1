import type { Metadata } from "next";
import ProfileForm from "@/features/profile/ProfileForm";
import DeactivateAccount from "@/features/profile/DeactivateAccount";

export const metadata: Metadata = { title: "Profile | Travel Platform" };

export default function ProfilePage() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-12">
      <div className="mb-5 h-1.5 w-16 rounded-full bg-brand-maroon" />
      <h1 className="text-3xl font-bold text-foreground">Your profile</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Update your name, phone and preferred currency.
      </p>
      <div className="mt-8">
        <ProfileForm />
      </div>
      <div className="mt-12">
        <DeactivateAccount />
      </div>
    </div>
  );
}