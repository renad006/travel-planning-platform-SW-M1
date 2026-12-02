import type { Metadata } from "next";
import ChangePasswordForm from "@/features/auth/ChangePasswordForm";

export const metadata: Metadata = {
  title: "Change password | Travel Platform",
};

export default function ChangePasswordPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <ChangePasswordForm />
    </div>
  );
}