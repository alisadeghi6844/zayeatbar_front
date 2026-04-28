export function NextLoading({
  title = 'در حال بارگذاری',
  subtitle = 'لطفا چند لحظه منتظر بمانید...',
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto flex min-h-[320px] w-full max-w-[960px] items-center justify-center px-4 py-10 md:px-6">
      <div className="w-full rounded-xl border border-border bg-card p-6 text-center shadow-sm md:p-8">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
        <p className="text-base font-bold text-foreground">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}
