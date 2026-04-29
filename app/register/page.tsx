import { AuthPage } from "@/src/features/auth/components/AuthPage";

type RegisterPageProps = {
  searchParams?: {
    message?: string;
  };
};

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  return <AuthPage initialMode="register" message={searchParams?.message} />;
}
