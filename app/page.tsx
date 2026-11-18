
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
      "Capture receipts directly through your device camera or upload existing receipt images.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Extraction",
    description:
      "Extract merchant details, purchase dates, items, quantities, prices, taxes, and totals.",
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
      "Organize transactions, manage categories, and maintain searchable purchase records.",
  },
  {
    icon: Wallet,
    title: "Budget Management",
    description:
      "Set budgets, establish category limits, and monitor your spending.",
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
    title: "Capture",
    description:
      "Scan your receipt using the in-app camera or upload an existing image.",
    icon: Camera,
  },
  {
    number: "02",
    title: "Verify",
    description:
      "Review the information extracted by AI and correct any inaccurate details.",
    icon: FileCheck2,
  },
  {
    number: "03",
    title: "Organize",
    description:
      "Save your verified transaction and include it in your expense records.",
    icon: Receipt,
  },
];

function Brand() {
  return (
    <Link
      href="/"
      aria-label="ReceiptScan AI home"
      className="flex w-fit items-center gap-2.5"
    >
      <Image
        src="/logo.png"
        alt="ReceiptScan AI"
        width={42}
        height={42}
        priority
        className="landing-logo"
      />

      <span className="text-[17px] font-bold tracking-tight text-[#23352C]">
        ReceiptScan <span className="text-[#12A978]">AI</span>
      </span>
    </Link>
  );
}

function IphonePreview() {
  return (
    <div className="phone-stage">
      <div className="phone-glow" />

      <div className="iphone">
        <div className="iphone-screen">
          <div className="iphone-island" />

          <div className="iphone-status">
            <span>9:41</span>
            <span>● ● ●</span>
          </div>

          <div className="iphone-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-semibold tracking-wider text-[#829087]">
                  RECEIPTSCAN AI
                </p>
                <h3 className="mt-1 text-[18px] font-bold tracking-tight text-[#23352C]">
                  Scan receipt
                </h3>
              </div>

              <span className="flex size-9 items-center justify-center rounded-full border border-[#E4EBE5] bg-white text-[#075B48]">
                <Camera size={17} />
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#425449]">
                Position your receipt
              </span>
              <span className="scan-status">
                <span className="scan-status-dot" />
                Scanning
              </span>
            </div>

            <div className="camera-preview mt-3">
              <div className="camera-receipt">
                <div className="text-center">
                  <p className="text-[11px] font-extrabold tracking-wide text-[#26372F]">
                    FRESH MARKET
                  </p>
                  <p className="mt-1 text-[6px] tracking-widest text-[#929B93]">
                    SAMPLE RECEIPT
                  </p>
                </div>

                <div className="camera-receipt-line long mt-5" />
                <div className="camera-receipt-line medium" />
                <div className="camera-receipt-line short" />

                <div className="camera-receipt-line long mt-5" />
                <div className="camera-receipt-line medium" />
                <div className="camera-receipt-line long" />
                <div className="camera-receipt-line short" />

                <div className="my-3 border-t border-dashed border-[#DCE5DD]" />

                <div className="flex justify-between text-[8px] font-bold text-[#26372F]">
                  <span>TOTAL</span>
                  <span>₱1,245.50</span>
                </div>

                <div className="camera-receipt-line medium mt-3" />
                <div className="camera-receipt-line short" />
              </div>

              <div className="camera-frame">
                <span className="camera-corner tl" />
                <span className="camera-corner tr" />
                <span className="camera-corner bl" />
                <span className="camera-corner br" />
              </div>

              <div className="camera-beam" />
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#26372F]">
                  Detected information
                </span>
                <span className="text-[9px] font-medium text-[#0C946B]">
                  Preview
                </span>
              </div>

              <div className="phone-detail mt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[#829087]">
                    Merchant
                  </span>
                  <span className="text-[10px] font-semibold text-[#26372F]">
                    Fresh Market
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[#829087]">
                    Total amount
                  </span>
                  <span className="text-sm font-bold text-[#075B48]">
                    ₱1,245.50
                  </span>
                </div>
              </div>

              <div className="phone-review-button mt-3">
                <ScanLine size={15} />
                <span className="text-[11px] font-semibold">
                  Review receipt
                </span>
              </div>
            </div>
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
      <p className="mt-5 text-[15px] leading-7 text-[#748078]">
        {description}
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="bg-[#FFFFFF]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#E8EEE8] bg-white/95 backdrop-blur-md">
        <div className="landing-container flex h-[76px] items-center justify-between">
          <Brand />

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-9 md:flex"
          >
            <Link
              href="#features"
              className="text-[13px] font-medium text-[#637168] transition-colors hover:text-[#075B48]"
            >
              Features
            </Link>

            <Link
              href="#how-it-works"
              className="text-[13px] font-medium text-[#637168] transition-colors hover:text-[#075B48]"
            >
              How it works
            </Link>

            <Link
              href="#about"
              className="text-[13px] font-medium text-[#637168] transition-colors hover:text-[#075B48]"
            >
              About
            </Link>
          </nav>

          <div className="flex items-center gap-5">
            <Link
              href="/auth/login"
              className="hidden text-[13px] font-semibold text-[#34483B] hover:text-[#075B48] sm:block"
            >
              Log in
            </Link>

            <Link
              href="/auth/login"
              className="landing-primary-button min-h-[42px] px-5 text-[13px]"
            >
              Get started
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-[#FAFCFA]">
        <div className="landing-container grid items-center gap-12 py-16 md:py-20 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="max-w-[550px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DDE9DF] bg-white px-3 py-2">
              <span className="size-2 rounded-full bg-[#12A978]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#075B48]">
                Smarter receipt management
              </span>
            </div>

            <h1 className="landing-heading mt-7 text-[43px] sm:text-[56px] lg:text-[62px]">
              Every purchase deserves a better way to{" "}
              <span className="text-[#087354]">keep track.</span>
            </h1>

            <p className="mt-6 max-w-[465px] text-[15px] leading-8 text-[#748078]">
              Capture receipts, organize purchases, and understand
              your spending. Turn everyday transactions into
              meaningful financial records with ReceiptScan AI.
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
                Explore how it works
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs text-[#718078]">
              <Check size={15} className="text-[#12A978]" />
              <span>Capture, verify, and organize in one place.</span>
            </div>
          </div>

          <div>
            <IphonePreview />
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="landing-section bg-white">
        <div className="landing-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <SectionHeading
            eyebrow="About ReceiptScan AI"
            title="Your receipts, organized into information you can use."
            description="Keeping track of physical receipts and everyday purchases can be difficult. ReceiptScan AI helps turn receipt images into structured financial records that you can review, organize, and monitor."
          />

          <div className="space-y-7">
            {[
              {
                icon: Camera,
                title: "Capture receipts conveniently",
                description:
                  "Use the in-app camera or upload an existing receipt image.",
              },
              {
                icon: Sparkles,
                title: "Let AI handle the extraction",
                description:
                  "Convert receipt information into structured purchase details.",
              },
              {
                icon: LockKeyhole,
                title: "Review before saving",
                description:
                  "Verify and correct extracted information before confirming transactions.",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.title} className="flex gap-4">
                  <span className="feature-icon shrink-0">
                    <Icon size={21} />
                  </span>

                  <div>
                    <h3 className="text-[15px] font-bold text-[#26372F]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-[#748078]">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="landing-section bg-[#F7FAF7]">
        <div className="landing-container">
          <SectionHeading
            eyebrow="Features"
            title="Everything you need to manage everyday expenses."
            description="A practical collection of tools for capturing receipts, managing transactions, and keeping track of your spending."
          />

          <div className="mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article key={feature.title} className="feature-card">
                  <span className="feature-icon">
                    <Icon size={21} />
                  </span>

                  <h3 className="mt-6 text-[16px] font-bold text-[#26372F]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#748078]">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="landing-section bg-white">
        <div className="landing-container">
          <div className="mx-auto max-w-[610px] text-center">
            <SectionHeading
              eyebrow="How it works"
              title="From receipt to organized expense."
              description="A straightforward process that gives you control over every recorded transaction."
            />
          </div>

          <div className="mt-14 grid gap-9 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.number}
                  className="relative border-t border-[#DFE9E0] pt-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-widest text-[#0B946B]">
                      STEP {step.number}
                    </span>
                    <Icon size={22} className="text-[#075B48]" />
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-[#26372F]">
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-[330px] text-sm leading-7 text-[#748078]">
                    {step.description}
                  </p>

                  {index !== 2 && (
                    <ArrowRight
                      size={18}
                      className="absolute right-0 top-6 hidden text-[#A5B9A9] md:block"
                    />
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Light CTA */}
      <section className="bg-white pb-20">
        <div className="landing-container">
          <div className="flex flex-col justify-between gap-8 rounded-2xl border border-[#DFE9E0] bg-[#EAF2EC] px-7 py-12 sm:px-12 md:flex-row md:items-center">
            <div className="max-w-[600px]">
              <p className="landing-eyebrow">
                Start with ReceiptScan AI
              </p>

              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#23352C] sm:text-[39px]">
                Make every receipt easier to manage.
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#63766A]">
                Bring your purchase records together and gain
                a clearer understanding of your spending.
              </p>
            </div>

            <Link
              href="/auth/login"
              className="landing-primary-button shrink-0"
            >
              Create your account
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E6ECE6] bg-white">
        <div className="landing-container py-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <Brand />

              <p className="mt-4 max-w-[310px] text-sm leading-7 text-[#748078]">
                A simpler way to capture receipts, organize
                transactions, and understand everyday spending.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#26372F]">
                Explore
              </h3>

              <div className="mt-5 flex flex-col gap-4">
                <Link
                  href="#features"
                  className="text-sm text-[#748078] hover:text-[#075B48]"
                >
                  Features
                </Link>
                <Link
                  href="#how-it-works"
                  className="text-sm text-[#748078] hover:text-[#075B48]"
                >
                  How it works
                </Link>
                <Link
                  href="#about"
                  className="text-sm text-[#748078] hover:text-[#075B48]"
                >
                  About
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#26372F]">
                Account
              </h3>

              <div className="mt-5 flex flex-col gap-4">
                <Link
                  href="/auth/login"
                  className="text-sm text-[#748078] hover:text-[#075B48]"
                >
                  Log in
                </Link>
                <Link
                  href="/auth/login"
                  className="text-sm text-[#748078] hover:text-[#075B48]"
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
