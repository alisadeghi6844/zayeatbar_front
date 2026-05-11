type ListingDetailDescriptionProps = {
  text: string;
};

export function ListingDetailDescription({ text }: ListingDetailDescriptionProps) {
  return (
    <section aria-labelledby="listing-desc-heading">
      <h2
        id="listing-desc-heading"
        className="section-title mb-4 border-b border-border pb-3 text-lg font-bold text-foreground max-sm:text-[17.5px]"
      >
        شرح کامل آگهی
      </h2>
      <p className="description-text whitespace-pre-line text-[15px] leading-[1.95] text-secondary-foreground max-sm:text-[14.5px]">
        {text}
      </p>
    </section>
  );
}
