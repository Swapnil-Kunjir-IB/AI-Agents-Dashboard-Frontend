import { Button } from '@/components/ui/button';
import { PageContainer, SectionCard } from '@/components/common';

/** Shown instead of a blank page if something on screen fails to render. */
export function ErrorScreen({ error, reset }: { error: unknown; reset: () => void }) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <PageContainer className="py-10">
      <SectionCard title="Something went wrong on this page" question="The rest of the dashboard still works. Try again, or go back to the Executive summary.">
        <div className="flex flex-wrap gap-2">
          <Button onClick={reset}>Try again</Button>
          <Button variant="outline" asChild><a href="/executive">Go to Executive summary</a></Button>
        </div>
        <details className="mt-3 text-caption text-muted-foreground"><summary className="cursor-pointer">Details for the developers</summary><pre className="mt-2 whitespace-pre-wrap">{message}</pre></details>
      </SectionCard>
    </PageContainer>
  );
}
