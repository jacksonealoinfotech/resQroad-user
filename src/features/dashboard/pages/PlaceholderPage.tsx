import { PageContainer } from '@/components/layout/PageContainer';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';

export interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <PageContainer maxWidth="lg">
      <PageHeader title={title} subtitle={description} />
      <Card>
        <div className="flex min-h-52 flex-col items-center justify-center text-center">
          <p className="text-sm font-medium text-[var(--color-text-primary)]">
            This screen is ready for implementation.
          </p>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Content for {title} will be added here.
          </p>
        </div>
      </Card>
    </PageContainer>
  );
}
