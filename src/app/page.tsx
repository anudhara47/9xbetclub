import { AuthForm } from '@/components/auth-form';

export default function Home() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <AuthForm />
    </main>
  );
}
