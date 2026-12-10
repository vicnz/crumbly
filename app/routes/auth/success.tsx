import { IconMailCheck } from "@tabler/icons-react";
import { Separator } from "~/components/ui/separator";

export default function SuccessBlock() {
  return (
    <div className="flex w-full max-w-sm min-w-sm flex-col items-center gap-y-4 rounded-md border border-muted bg-background px-6 py-8 shadow-lg shadow-primary/10">
      <IconMailCheck className="text-primary" size={32} />
      <h1 className="text-xl font-bold">Check Your Inbox</h1>
      <p className="text-muted-foreground text-center">
        An email confirmation link was sent to your registered inbox.
      </p>
      <Separator />
      <em className="text-xs text-muted-foreground text-center">
        You can close this window
      </em>
    </div>
  );
}
