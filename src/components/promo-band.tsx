import { Building2, FileText, IndianRupee, MessagesSquare } from "lucide-react";

const PROMISES = [
  {
    icon: Building2,
    title: "Verified suppliers",
    text: "Every catalogue line is listed by a named manufacturer or distributor.",
  },
  {
    icon: FileText,
    title: "One enquiry, many quotes",
    text: "Shortlist what you need and send it once. Suppliers call you back directly.",
  },
  {
    icon: MessagesSquare,
    title: "No account, no cart",
    text: "Browse and shortlist without signing in. Quotes happen on the phone.",
  },
  {
    icon: IndianRupee,
    title: "Indicative INR pricing",
    text: "Fixed price, price range or quote on request, shown per line.",
  },
];

/**
 * Slim promise strip under the hero. Four claims, each one something the
 * catalogue actually does — no badges or counters that are not backed by data.
 */
export function PromoBand() {
  return (
    <section aria-label="Why source on SOREX" className="border-b border-line bg-surface">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-3 gap-y-5 px-4 py-6 sm:gap-x-6 sm:py-7 lg:grid-cols-4 lg:gap-8">
        {PROMISES.map((item) => (
          <div key={item.title} className="flex min-w-0 items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent/10 text-accent sm:h-10 sm:w-10">
              <item.icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-bold leading-[18px] text-ink sm:text-sm sm:leading-5">
                {item.title}
              </p>
              <p className="mt-0.5 hidden text-[12px] leading-[17px] text-muted sm:block">
                {item.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
