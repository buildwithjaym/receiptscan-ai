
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
  ShieldCheck,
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
    icon: Camera,
    title: "Capture your receipt",
    description:
      "Scan a receipt using the in-app camera or upload an existing image.",
  },
  {
    number: "02",
    icon: FileCheck2,
    title: "Review the details",
    description:
      "Let AI extract the information, then verify and correct the details.",
  },
  {
    number: "03",
    icon: ChartNoAxesCombined,
    title: "Organize your expenses",
    description:
      "Save verified transactions and monitor your spending records.",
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
        width={43}
        height={43}
        priority
        className="landing-logo"
      />

      <span className="text-[17px] font-bold tracking-tight text-[#111111]">
        ReceiptScan <span className="text-[#555555]">AI</span>
      </span>
    </Link>
  );
}

function IphonePreview() {
  return (
    <div className="hero-stage">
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
                <p className="text-[9px] font-bold tracking-wider text-[#888888]">
                  RECEIPTSCAN AI
                </p>
                <h3 className="mt-1 text-[18px] font-bold text-[#111111]">
                  Scan receipt
                </h3>
              </div>

              <span className="flex size-9 items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#111111]">
                <Camera size={17} />
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[#555555]">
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
                  <p className="text-[11px] font-extrabold tracking-wide text-[#222222]">
                    FRESH MARKET
                  </p>
                  <p className="mt-1 text-[6px] tracking-widest text-[#929292]">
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

                <div className="my-3 border-t border-dashed border-[#DDDDDD]" />

                <div className="flex justify-between text-[8px] font-bold text-[#222222]">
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

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#222222]">
                Detected information
              </span>
              <span className="text-[9px] font-semibold text-[#555555]">
                Preview
              </span>
            </div>

            <div className="phone-detail mt-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#888888]">
                  Merchant
                </span>
                <span className="text-[10px] font-semibold text-[#222222]">
                  Fresh Market
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#888888]">
                  Total amount
                </span>
                <span className="text-sm font-bold text-[#111111]">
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

      <div className="floating-glass floating-glass-left hidden sm:block">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#F1F1F1] text-[#111111]">
            <Check size={16} />
          </span>
          <div>
            <p className="text-[10px] font-bold text-[#222222]">
              Receipt detected
            </p>
            <p className="mt-0.5 text-[9px] text-[#888888]">
              Ready for review
            </p>
          </div>
        </div>
      </div>

      <div className="floating-glass floating-glass-right hidden sm:block">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#F1F1F1] text-[#111111]">
            <Sparkles size={16} />
          </span>
          <div>
            <p className="text-[10px] font-bold text-[#222222]">
              AI extraction
            </p>
            <p className="mt-0.5 text-[9px] text-[#888888]">
              Purchase information
            </p>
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
    <div className="mx-auto w-full max-w-[610px] text-center lg:mx-0 lg:text-left">
      <p className="landing-eyebrow">{eyebrow}</p>

      <h2 className="landing-heading mt-4 text-3xl sm:text-[40px]">
        {title}
      </h2>

      <p className="mt-5 text-[15px] leading-7 text-[#737373]">
        {description}
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="bg-white">
      <header className="sticky top-0 z-50 border-b border-[#EEEEEE] bg-white/90 backdrop-blur-xl">
        <div className="landing-container flex h-[76px] items-center justify-between">
          <Brand />

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-9 md:flex"
          >
            <Link
              href="#features"
              className="text-[13px] font-medium text-[#666666] transition-colors hover:text-black"
            >
              Features
            </Link>

            <Link
              href="#how-it-works"
              className="text-[13px] font-medium text-[#666666] transition-colors hover:text-black"
            >
              How it works
            </Link>

            <Link
              href="#about"
              className="text-[13px] font-medium text-[#666666] transition-colors hover:text-black"
            >
              About
            </Link>
          </nav>

          <div className="flex items-center gap-5">
            <Link
              href="/auth/login"
              className="hidden text-[13px] font-semibold text-[#333333] hover:text-black sm:block"
            >
              Log in
            </Link>

            <Link
              href="/auth/login"
              className="landing-primary-button min-h-[43px] px-5 text-[13px]"
            >
              Get started
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      <section className="hero-section">
        <div className="landing-container grid items-center gap-10 py-14 sm:py-16 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-20">
          <div className="mx-auto w-full max-w-[550px] text-center lg:mx-0 lg:text-left">
            <div className="glass-surface inline-flex items-center justify-center gap-2 rounded-full px-3.5 py-2">
              <span className="size-2 rounded-full bg-black" />
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#333333]">
                Smarter receipt management
              </span>
            </div>

            <h1 className="landing-heading mx-auto mt-7 max-w-[520px] text-[39px] sm:text-[48px] lg:mx-0 lg:text-[62px]">
              Your receipts. Your expenses.{" "}
              <span className="text-[#737373]">
                All organized.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-[450px] text-[14px] leading-7 text-[#737373] sm:text-[15px] sm:leading-8 lg:mx-0">
              Capture receipts, organize purchases, and understand
              your spending. Turn everyday transactions into
              meaningful financial records with ReceiptScan AI.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="/auth/login"
                className="landing-primary-button w-full max-w-[320px] sm:w-auto"
              >
                Create account
                <ArrowRight size={17} />
              </Link>

              <Link
                href="#how-it-works"
                className="landing-secondary-button w-full max-w-[320px] sm:w-auto"
              >
                Explore how it works
              </Link>
            </div>

            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#737373] lg:justify-start">
              <ShieldCheck size={16} className="shrink-0 text-[#333333]" />
              <span>Capture, review, and organize in one place.</span>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[600px]">
            <IphonePreview />
          </div>
        </div>
      </section>

      <section id="about" className="landing-section bg-white">
        <div className="landing-container grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <SectionHeading
            eyebrow="About ReceiptScan AI"
            title="Turn paper receipts into organized financial records."
            description="Keeping track of physical receipts and everyday purchases can become difficult. ReceiptScan AI brings receipt capture, transaction records, and expense monitoring together in one platform."
          />

          <div className="mx-auto w-full max-w-[480px] space-y-8 lg:mx-0">
            {[
              {
                icon: Camera,
                title: "Capture receipts conveniently",
                description:
                  "Use the in-app camera or upload an existing receipt image.",
              },
              {
                icon: Sparkles,
                title: "Simplify information extraction",
                description:
                  "Convert receipt details into structured purchase information using AI.",
              },
              {
                icon: LockKeyhole,
                title: "Review before saving",
                description:
                  "Verify and correct extracted details before confirming transactions.",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.title} className="flex gap-4 text-left">
                  <span className="feature-icon shrink-0">
                    <Icon size={21} />
                  </span>

                  <div>
                    <h3 className="text-[15px] font-bold text-[#222222]">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-[#737373]">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="features" className="landing-section bg-white">
        <div className="landing-container">
          <SectionHeading
            eyebrow="Features"
            title="A smarter way to manage everyday expenses."
            description="Everything you need to capture receipts, manage transactions, and keep track of your spending."
          />

          <div className="mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="feature-card text-left"
                >
                  <span className="feature-icon">
                    <Icon size={21} />
                  </span>

                  <h3 className="mt-6 text-[16px] font-bold text-[#222222]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#737373]">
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
          <SectionHeading
            eyebrow="How it works"
            title="Three simple steps to organized expenses."
            description="A straightforward process that puts you in control of your purchase records."
          />

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.number}
                  className="relative rounded-xl border border-[#E9E9E9] bg-white p-7 shadow-[0_5px_22px_rgba(0,0,0,0.025)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-widest text-[#777777]">
                      STEP {step.number}
                    </span>

                    <span className="feature-icon">
                      <Icon size={20} />
                    </span>
                  </div>

                  <h3 className="mt-7 text-lg font-bold text-[#222222]">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#737373]">
                    {step.description}
                  </p>

                  {index !== 2 && (
                    <ArrowRight
                      size={17}
                      className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-[#999999] md:block"
                    />
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white pb-20">
        <div className="landing-container">
          <div className="glass-card relative overflow-hidden rounded-2xl px-7 py-12 text-center sm:px-12 md:flex md:items-center md:justify-between md:gap-10 md:text-left">
            <div className="pointer-events-none absolute -right-20 -top-28 size-80 rounded-full border border-[#EEEEEE] bg-[#FAFAFA] blur-3xl" />

            <div className="relative z-10 mx-auto max-w-[600px] md:mx-0">
              <p className="landing-eyebrow">
                Start with ReceiptScan AI
              </p>

              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#111111] sm:text-[39px]">
                A better way to keep your expenses organized.
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#737373]">
                Bring your purchase records together and gain
                a clearer understanding of your spending.
              </p>
            </div>

            <Link
              href="/auth/login"
              className="landing-primary-button relative z-10 mx-auto mt-8 w-full max-w-[300px] shrink-0 md:mx-0 md:mt-0 md:w-auto"
            >
              Create your account
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#EAEAEA] bg-white">
        <div className="landing-container py-12">
          <div className="grid gap-10 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-[1.5fr_1fr_1fr]">
            <div className="flex flex-col items-center sm:items-start">
              <Brand />

              <p className="mt-4 max-w-[310px] text-sm leading-7 text-[#737373]">
                A simpler way to capture receipts, organize
                transactions, and understand everyday spending.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#222222]">
                Explore
              </h3>

              <div className="mt-5 flex flex-col items-center gap-4 sm:items-start">
                <Link
                  href="#features"
                  className="text-sm text-[#737373] hover:text-black"
                >
                  Features
                </Link>

                <Link
                  href="#how-it-works"
                  className="text-sm text-[#737373] hover:text-black"
                >
                  How it works
                </Link>

                <Link
                  href="#about"
                  className="text-sm text-[#737373] hover:text-black"
                >
                  About
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#222222]">
                Account
              </h3>

              <div className="mt-5 flex flex-col items-center gap-4 sm:items-start">
                <Link
                  href="/auth/login"
                  className="text-sm text-[#737373] hover:text-black"
                >
                  Log in
                </Link>

                <Link
                  href="/auth/login"
                  className="text-sm text-[#737373] hover:text-black"
                >
                  Create account
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#EAEAEA] pt-6 text-center sm:flex-row sm:text-left">
            <p className="text-xs text-[#888888]">
              © 2026 ReceiptScan AI. All rights reserved.
            </p>

            <p className="text-xs text-[#888888]">
              Scan. Organize. Understand.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
