import { AuthPage } from "@/src/features/auth/components/AuthPage";
import { normalizeFeedback } from "@/src/lib/utils";

type LoginPageProps = {
  searchParams?: Promise<{
    message?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams;
  return <AuthPage initialMode="login" message={normalizeFeedback(query?.message)} />;
}
