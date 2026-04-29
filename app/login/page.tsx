import { AuthPage } from "@/src/features/auth/components/AuthPage";

type LoginPageProps = {
  searchParams?: {
    message?: string;
  };
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return <AuthPage initialMode="login" message={searchParams?.message} />;
}
