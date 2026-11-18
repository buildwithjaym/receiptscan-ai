
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChartNoAxesCombined,
  Check,
  FileCheck2,
  LockKeyhole,
  Receipt,
  ScanLine,
  Sparkles,
  Wallet,
} from "lucide-react";

const features = [
  {
    icon: Camera,
    title: "In-App Receipt Scanning",
    description:
      "Capture receipts directly using your device camera or upload an existing receipt image.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Extraction",
    description:
      "Extract merchant information, purchase dates, items, quantities, prices, taxes, and totals.",
  },
  {
    icon: FileCheck2,
    title: "Receipt Verification",
    description:
      "Review extracted information, correct errors, and confirm details before saving.",
  },
  {
    icon: Receipt,
    title: "Expense Organization",
    description:
      "Organize transactions, manage expense categories, and maintain searchable records.",
  },
  {
    icon: Wallet,
    title: "Budget Management",
    description:
      "Set spending budgets, establish category limits, and monitor your expenses.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Spending Insights",
    description:
      "Review spending patterns, compare expenses, and understand your financial activity.",
  },
];

const steps = [
  {
    number: "01",
    title: "Scan your receipt",
    description:
      "Capture a receipt using the in-app camera or select an existing image.",
    icon: Camera,
  },
  {
    number: "02",
    title: "Review the details",
    description:
      "Let AI extract the information and verify the details before proceeding.",
    icon: ScanLine,
  },
  {
    number: "03",
    title: "Save your expense",
    description:
      "Confirm the transaction and keep your financial records organized.",
    icon: FileCheck2,
  },
];

function Brand() {
  return (
    <Link
      href="/"
      aria-label="ReceiptScan AI homepage"
      className="flex w-fit items-center gap-2.5"
    >
      <Image
        src="/logo.png"
        alt="ReceiptScan AI logo"
        width={40}
        height={40}
        priority
        className="landing-logo"
      />

      <span className="text-[17px] font-bold tracking-tight text-[#24352D]">
        ReceiptScan
        <span className="text-[#12A978]"> AI</span>
      </span>
    </Link>
  );
}

function PhonePreview() {
  return (
    <div className="phone-stage">
      <div className="phone-device">
        <div className="phone-island" />

        <div className="phone-topbar">
          <span>9:41</span>
          <span>● ● ●</span>
        </div>

        <div className="phone-content">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[9px] font-semibold tracking-wider text-[#718078]">
                RECEIPTSCAN AI
              </p>
              <h2 className="mt-1 text-[17px] font-bold text-[#24352D]">
                Scan receipt
              </h2>
            </div>

            <span className="flex size-9 items-center justify-center rounded-full border border-[#E4EBE5] bg-white text-[#075B48]">
              <Camera size={17} />
            </span>
          </div>

          <div className="phone-camera-view mt-4">
            <div className="receipt-paper">
              <div className="text-center">
                <p className="text-[10px] font-extrabold tracking-wide text-[#24352D]">
                  FRESH MARKET
                </p>
                <p className="mt-1 text-[6px] text-[#8A958D]">
                  SAMPLE RECEIPT
                </p>
              </div>

              <div className="receipt-line long mt-4" />
              <div className="receipt-line medium" />
              <div className="receipt-line short" />

              <div className="receipt-line long mt-4" />
              <div className="receipt-line medium" />
              <div className="receipt-line long" />
              <div className="receipt-line short" />

              <div className="my-3 border-t border-dashed border-[#DCE5DD]" />

              <div className="flex justify-between text-[8px] font-bold text-[#24352D]">
                <span>TOTAL</span>
                <span>₱1,245.50</span>
              </div>

              <div className="receipt-line medium mt-3" />
              <div className="receipt-line short" />
            </div>

            <div className="absolute left-3 top-3 size-5 rounded-tl-md border-l-2 border-t-2 border-[#15966D]" />
            <div className="absolute right-3 top-3 size-5 rounded-tr-md border-r-2 border-t-2 border-[#15966D]" />
            <div className="absolute bottom-3 left-3 size-5 rounded-bl-md border-b-2 border-l-2 border-[#15966D]" />
            <div className="absolute bottom-3 right-3 size-5 rounded-br-md border-b-2 border-r-2 border-[#15966D]" />

            <div className="receipt-scanline" />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#24352D]">
              Receipt details
            </span>
            <span className="rounded-full bg-[#EAF2EC] px-2 py-1 text-[9px] font-semibold text-[#075B48]">
              Sample
            </span>
          </div>

          <div className="phone-result">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#718078]">
                Merchant
              </span>
              <span className="text-[10px] font-semibold text-[#24352D]">
                Fresh Market
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-[10px] text-[#718078]">
                Total amount
              </span>
              <span className="text-sm font-bold text-[#075B48]">
                ₱1,245.50
              </span>
            </div>
          </div>

          <div className="phone-action mt-3">
            <ScanLine size={15} />
            <span className="text-[11px] font-semibold">
              Review receipt
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-[600px]">
      <p className="landing-eyebrow">{eyebrow}</p>

      <h2 className="landing-heading mt-4 text-3xl sm:text-[40px]">
        {title}
      </h2>

      <p className="mt-5 text-[15px] leading-7 text-[#718078]">
        {description}
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <header className="sticky top-0 z-50 border-b border-[#E4EBE5] bg-white/95 backdrop-blur-sm">
        <div className="landing-container flex h-[72px] items-center justify-between">
          <Brand />

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 md:flex"
          >
            <Link
              href="#features"
              className="text-[13px] font-medium text-[#647168] hover:text-[#075B48]"
            >
              Features
            </Link>

            <Link
              href="#how-it-works"
              className="text-[13px] font-medium text-[#647168] hover:text-[#075B48]"
            >
              How it works
            </Link>

            <Link
              href="#about"
              className="text-[13px] font-medium text-[#647168] hover:text-[#075B48]"
            >
              About
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/auth/login"
              className="hidden text-[13px] font-semibold text-[#34483B] hover:text-[#12A978] sm:block"
            >
              Log in
            </Link>

            <Link
              href="/auth/login"
              className="landing-primary-button min-h-10 px-4 text-xs"
            >
              Get started
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-[#F8FAF8]">
        <div className="landing-container grid items-center gap-12 py-16 md:py-20 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-[560px]">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-[#12A978]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.13em] text-[#075B48]">
                Smarter receipt management
              </span>
            </div>

            <h1 className="landing-heading mt-7 text-[43px] sm:text-[56px] lg:text-[62px]">
              Every receipt has a story.{" "}
              <span className="text-[#075B48]">
                Make yours count.
              </span>
            </h1>

            <p className="mt-6 max-w-[470px] text-[15px] leading-8 text-[#718078]">
              Capture receipts, organize your purchases, and understand
              your spending. ReceiptScan AI helps turn everyday
              transactions into meaningful financial records.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/auth/login"
                className="landing-primary-button"
              >
                Create account
                <ArrowRight size={17} />
              </Link>

              <Link
                href="#how-it-works"
                className="landing-secondary-button"
              >
                See how it works
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs text-[#718078]">
              <Check size={15} className="text-[#12A978]" />
              <span>Scan, review, and organize your receipts in one place.</span>
            </div>
          </div>

          <div>
            <PhonePreview />
          </div>
        </div>
      </section>

      <section id="about" className="landing-section bg-white">
        <div className="landing-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="About ReceiptScan AI"
              title="Less time organizing receipts. More clarity about your spending."
              description="Receipts contain valuable purchase information, but keeping track of them manually can become difficult. ReceiptScan AI brings receipt capture, transaction records, and expense monitoring together."
            />
          </div>

          <div className="grid gap-6">
            <div className="flex gap-4 border-b border-[#E8EEE8] pb-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF2EC] text-[#075B48]">
                <Camera size={21} />
              </span>
              <div>
                <h3 className="font-semibold text-[#24352D]">
                  Capture receipts conveniently
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#718078]">
                  Use the in-app camera or upload receipt images to
                  start recording your purchases.
                </p>
              </div>
            </div>

            <div className="flex gap-4 border-b border-[#E8EEE8] pb-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF2EC] text-[#075B48]">
                <Sparkles size={21} />
              </span>
              <div>
                <h3 className="font-semibold text-[#24352D]">
                  Simplify information extraction
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#718078]">
                  Use AI-assisted processing to turn receipt images
                  into structured purchase information.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF2EC] text-[#075B48]">
                <LockKeyhole size={21} />
              </span>
              <div>
                <h3 className="font-semibold text-[#24352D]">
                  Maintain control of your records
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#718078]">
                  Review and correct extracted details before
                  confirming and saving your transactions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="landing-section bg-[#F8FAF8]">
        <div className="landing-container">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Features"
              title="Everything you need to manage your expenses."
              description="From receipt scanning to budget monitoring, keep your purchase records organized with practical financial tools."
            />

            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#075B48] hover:text-[#12A978]"
            >
              Get started
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="feature-card"
                >
                  <span className="flex size-11 items-center justify-center rounded-lg bg-[#EAF2EC] text-[#075B48]">
                    <Icon size={21} />
                  </span>

                  <h3 className="mt-6 text-[16px] font-bold text-[#24352D]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#718078]">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="landing-section bg-white">
        <div className="landing-container">
          <div className="mx-auto max-w-[600px] text-center">
            <SectionHeading
              eyebrow="How it works"
              title="Three simple steps to organized expenses."
              description="A straightforward process that helps you move from a physical receipt to a verified digital transaction."
            />
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.number}
                  className="relative border-t border-[#DCE7DE] pt-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-widest text-[#12A978]">
                      STEP {step.number}
                    </span>

                    <Icon size={22} className="text-[#075B48]" />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-[#24352D]">
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-[330px] text-sm leading-7 text-[#718078]">
                    {step.description}
                  </p>

                  {index !== 2 && (
                    <ArrowRight
                      size={18}
                      className="absolute right-0 top-6 hidden text-[#A7B8AA] md:block"
                    />
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#075B48] py-16">
        <div className="landing-container flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-[600px]">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B9DDC9]">
              Start with ReceiptScan AI
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-[40px]">
              Make managing your receipts easier.
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#D8E9DE]">
              Bring your purchases and expense records together
              in one organized place.
            </p>
          </div>

          <Link
            href="/auth/login"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-bold text-[#075B48] transition-colors hover:bg-[#EAF2EC]"
          >
            Create account
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#E4EBE5] bg-white">
        <div className="landing-container py-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
            <div>
              <Brand />

              <p className="mt-4 max-w-[300px] text-sm leading-7 text-[#718078]">
                A simpler way to capture receipts, organize
                transactions, and understand everyday spending.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#24352D]">
                Explore
              </h3>

              <div className="mt-5 flex flex-col gap-4">
                <Link
                  href="#features"
                  className="text-sm text-[#718078] hover:text-[#075B48]"
                >
                  Features
                </Link>

                <Link
                  href="#how-it-works"
                  className="text-sm text-[#718078] hover:text-[#075B48]"
                >
                  How it works
                </Link>

                <Link
                  href="#about"
                  className="text-sm text-[#718078] hover:text-[#075B48]"
                >
                  About us
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#24352D]">
                Account
              </h3>

              <div className="mt-5 flex flex-col gap-4">
                <Link
                  href="/auth/login"
                  className="text-sm text-[#718078] hover:text-[#075B48]"
                >
                  Log in
                </Link>

                <Link
                  href="/auth/login"
                  className="text-sm text-[#718078] hover:text-[#075B48]"
                >
                  Create account
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#E8EEE8] pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-[#849087]">
              © 2026 ReceiptScan AI. All rights reserved.
            </p>

            <p className="text-xs text-[#849087]">
              Scan. Organize. Understand.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
