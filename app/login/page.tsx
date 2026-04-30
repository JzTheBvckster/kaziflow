import { AuthPage } from "@/src/features/auth/components/AuthPage";

type LoginPageProps = {
  searchParams?: Promise<{
    message?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams;
  return <AuthPage initialMode="login" message={normalizeFeedback(query?.message)} />;
}

function normalizeFeedback(value?: string) {
  return value?.slice(0, 180);
}
