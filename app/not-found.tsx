import Link from "next/link";
import { Button } from "@/src/components/ui/button";
import { NeoIcon } from "@/src/components/ui/neo-icon";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <div className="mb-6 rounded-full bg-muted p-6">
        <NeoIcon name="attention" size={48} />
      </div>
      <h1 className="mb-2 font-heading text-4xl font-bold">Page not found</h1>
      <p className="mb-8 max-w-md text-muted-foreground">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Button asChild>
        <Link href="/">
          <NeoIcon name="leftArrow" size={18} /> Return Home
        </Link>
      </Button>
    </div>
  );
}
