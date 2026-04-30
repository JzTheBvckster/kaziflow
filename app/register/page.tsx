import { AuthPage } from "@/src/features/auth/components/AuthPage";

type RegisterPageProps = {
  searchParams?: Promise<{
    message?: string;
  }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const query = await searchParams;
  return <AuthPage initialMode="register" message={normalizeFeedback(query?.message)} />;
}

function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}
