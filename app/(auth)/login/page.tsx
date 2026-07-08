import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { BrandMark } from "@/components/layout/BrandMark";

export const metadata = {
  title: "Login"
};

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-8">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <BrandMark />
        </div>
        <h1 className="mb-2 text-center text-4xl font-black text-slate-950">Parent Login</h1>
        <p className="mb-6 text-center font-bold text-slate-600">Open your family learning portal.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
