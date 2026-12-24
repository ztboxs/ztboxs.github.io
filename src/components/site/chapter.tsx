// A heading on the left with its words on the right.
export function Chapter({
  title,
  children,
}: {
  title: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="two-columns gap-y-7.5 not-first:mt-20 @min-[52rem]/page:not-first:mt-[clamp(96px,17vh,170px)]">
      <h3 className="text-[clamp(32px,7cqw,44px)] leading-tight text-balance @min-[52rem]/page:text-[clamp(32px,4.3cqw,56px)]">
        {title}
      </h3>
      <div className="md:text-lg md:leading-[2.05]">{children}</div>
    </section>
  )
}
