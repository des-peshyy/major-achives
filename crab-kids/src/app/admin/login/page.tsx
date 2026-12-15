import { LoginForm } from "@/components/admin/LoginForm";

export default function Page() {
  return (
    <main className="mx-auto max-w-md p-6">
      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
        <LoginForm />
      </section>
    </main>
  );
}
