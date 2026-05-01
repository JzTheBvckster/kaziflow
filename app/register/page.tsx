import { AuthPage } from "@/src/features/auth/components/AuthPage";
import { normalizeFeedback } from "@/src/lib/utils";

type RegisterPageProps = {
  searchParams?: Promise<{
    message?: string;
  }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const query = await searchParams;
  return <AuthPage initialMode="register" message={normalizeFeedback(query?.message)} />;
}
