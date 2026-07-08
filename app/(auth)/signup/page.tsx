import { SignupForm } from "@/components/auth/SignupForm";
import { BrandMark } from "@/components/layout/BrandMark";

export const metadata = {
  title: "Sign Up"
};

export default function SignupPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-8">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <BrandMark />
        </div>
        <h1 className="mb-2 text-center text-4xl font-black text-slate-950">Create Parent Account</h1>
        <p className="mb-6 text-center font-bold text-slate-600">Set up profiles for each child.</p>
        <SignupForm />
      </div>
    </main>
  );
}
