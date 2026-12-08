::: {align="center"}
# ReceiptScan AI

### Scan smarter. Organize better. Understand your spending.

![ReceiptScan AI animated typing
banner](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1000&color=111827&center=true&vCenter=true&width=720&lines=Turn+paper+receipts+into+digital+records.;Extract+purchase+details+with+Gemini+AI.;Keep+your+expenses+organized+in+one+place.)

[![Next.js](https://img.shields.io/badge/Next.js-App_Router-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Google
Gemini](https://img.shields.io/badge/AI-Google_Gemini-8E75B2?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Status](https://img.shields.io/badge/Project-Development-orange)]()
:::

------------------------------------------------------------------------

## About the Project

**ReceiptScan AI** is an AI-assisted receipt scanning and expense
management web application. It is designed to help users turn
information printed on physical receipts into organized digital expense
records.

Instead of manually typing every purchase detail, a user can capture a
receipt using a device camera or upload an existing image. The
application prepares the image for processing and sends it to a
configured Google Gemini model for receipt information extraction. The
extracted information is returned in a structured format that can be
reviewed and used to create an expense record.

Saved records are associated with the authenticated user and stored in
Supabase. Users can then access their receipt history and organize their
expenses through the application.

The project combines image processing, AI-assisted data extraction,
authentication, cloud storage, and a responsive user interface in one
workflow.

> **Project status:** Under active development. Features, interface
> details, and configuration may change as development continues.
> Confirm the current implementation in the source code before treating
> every item in this README as production-ready.

## Purpose

The main purpose of ReceiptScan AI is to make receipt recording more
convenient, consistent, and accessible.

Receipts contain useful financial information, but keeping track of them
manually can be time-consuming. Paper receipts can be misplaced, while
manually encoding merchant names, dates, purchased items, and totals can
introduce errors.

ReceiptScan AI aims to reduce this effort by using AI to assist with
reading receipt images and converting visible transaction details into
structured digital information. It also provides a centralized place to
store and revisit those records.

### Project Objectives

1.  **Simplify receipt recording** --- provide camera capture and image
    upload options for adding receipts.
2.  **Assist information extraction** --- use Gemini AI to identify
    merchant, transaction, item, and financial details visible in a
    receipt.
3.  **Organize expense records** --- save receipt information in a
    structured database associated with the correct user.
4.  **Improve record accessibility** --- allow users to revisit saved
    receipts through history and expense pages.
5.  **Support expense awareness** --- present saved financial activity
    in a dashboard and expense-management interface.
6.  **Protect user information** --- use authentication and access
    policies to separate private receipt data between users.

## Problem Statement

Individuals and small-scale users often keep purchase records through
paper receipts, photographs, notes, or spreadsheets. These methods can
create several difficulties:

-   Receipt details must be encoded manually.
-   Paper receipts can fade, become damaged, or get lost.
-   Receipt photographs may remain scattered across a device's gallery.
-   Finding a specific transaction can take time.
-   Manual encoding can result in inconsistent merchant names, dates, or
    amounts.
-   Users may find it difficult to review their spending when
    transaction records are not organized.

ReceiptScan AI addresses these problems by combining AI-assisted receipt
extraction with centralized digital expense records.

## Target Users and Beneficiaries

ReceiptScan AI is intended for people who want a simpler way to record
and organize purchase information.

  -----------------------------------------------------------------------
  Target users / beneficiaries        Potential benefit
  ----------------------------------- -----------------------------------
  **Students**                        Keep track of school-related
                                      purchases, food expenses,
                                      transportation, and daily spending.

  **Employees and professionals**     Organize personal purchase records
                                      and make it easier to revisit
                                      transaction details.

  **Households and families**         Maintain a more organized record of
                                      grocery, household, and other daily
                                      expenses.

  **Freelancers and self-employed     Keep accessible records of
  individuals**                       purchases that may be relevant to
                                      personal or work expense tracking.

  **Small business owners**           Digitize and organize purchase
                                      receipts for easier reference and
                                      record keeping.

  **Budget-conscious individuals**    Review recorded expenses and become
                                      more aware of spending activity.
  -----------------------------------------------------------------------

**Primary beneficiaries:** Individual users who regularly receive paper
or printed receipts and want a convenient way to digitize and organize
them.

ReceiptScan AI is an expense-recording aid. It is not a replacement for
professional accounting, tax, or financial advice.

## Key Features

The following describes the intended application capabilities based on
the current project structure. Availability may depend on the latest
implementation.

### 1. User Authentication

-   Register an account using email and password.
-   Log in to an existing account.
-   Use authenticated sessions to access protected application pages.
-   Associate user profiles and receipt records with the authenticated
    account.

### 2. Receipt Scanning and Uploading

-   Open the receipt scanning interface.
-   Capture a receipt using a supported device camera.
-   Upload an existing receipt image.
-   Prepare or optimize an image before AI processing and storage.
-   Display scanning and processing feedback to the user.

### 3. AI-Powered Receipt Extraction

The application uses the Google Gemini API to analyze a receipt image
and return structured information.

The extraction process is designed to identify:

**Merchant information** - Merchant or business name - Branch -
Address - Contact number - Tax identification number (TIN) - Receipt or
transaction number

**Transaction information** - Transaction date - Transaction time -
Currency code - Payment method

**Financial information** - Subtotal - Tax amount - Discount amount -
Service charge - Delivery fee - Total amount - Amount paid - Change

**Tax information** - VATable sales - VAT amount - VAT-exempt sales -
Zero-rated sales

**Purchased items** - Item name - Quantity - Unit price - Total price

The extraction prompt prioritizes information that is visible on the
receipt. Missing or unreadable information should be represented as
unavailable rather than invented. AI extraction is not guaranteed to be
correct, so users should review important transaction details before
relying on them.

### 4. Expense Management

-   Display saved expense records.
-   Organize records by category when a category is assigned.
-   Search, filter, and sort expense records where supported by the
    interface.
-   Add or edit manually encoded expense information.
-   Review transaction amounts and dates.

### 5. Receipt History

-   View previously saved receipt records.
-   Revisit transaction information.
-   Open receipt details through the history interface.
-   Find saved transactions more conveniently than searching through a
    device gallery.

### 6. Dashboard

The dashboard is intended to provide an overview of recorded financial
activity, including receipt counts, expense totals, monthly spending,
and budget-related information where those modules are enabled.

### 7. User Profile

-   View account information.
-   Update profile details.
-   Upload or change a profile image.
-   Optimize profile images before uploading when supported by the
    image-processing flow.

## How It Works

The typical receipt-scanning workflow is:

1.  **Sign in** --- the user opens ReceiptScan AI and signs in to an
    account.
2.  **Choose a receipt input method** --- the user captures a receipt
    with a camera or uploads an existing image.
3.  **Prepare the image** --- the application validates and optimizes
    the image for the next processing steps.
4.  **Analyze the receipt** --- the server sends the image and
    extraction instructions to the configured Gemini model.
5.  **Receive structured information** --- Gemini returns receipt
    information in the expected structured format.
6.  **Review the extracted details** --- the user checks the extracted
    merchant, date, items, and amounts and corrects information when the
    interface allows it.
7.  **Save the record** --- the application stores the receipt
    information in Supabase and associates it with the authenticated
    user.
8.  **Access the record** --- the user can revisit saved information
    through the history and expense-management pages.

### Workflow Diagram

``` mermaid
flowchart TD
    A[User signs in] --> B[Choose camera or image upload]
    B --> C[Select or capture receipt]
    C --> D[Validate and optimize image]
    D --> E[Send image to secure server action]
    E --> F[Gemini AI analyzes receipt]
    F --> G[Return structured receipt data]
    G --> H[User reviews extracted information]
    H --> I[Save receipt and item records]
    I --> J[(Supabase Database)]
    I --> K[Receipt History]
    I --> L[Expenses and Dashboard]
```

## System Architecture

ReceiptScan AI follows a web application architecture in which the
frontend handles user interaction, server-side code coordinates
protected operations, Gemini performs AI-assisted extraction, and
Supabase stores application data.

``` mermaid
flowchart LR
    U[User / Browser] --> UI[Next.js Application]
    UI --> AUTH[Supabase Authentication]
    UI --> SERVER[Next.js Server Actions]
    SERVER --> IMG[Image Validation and Optimization]
    IMG --> AI[Google Gemini API]
    AI --> SERVER
    SERVER --> DB[(Supabase PostgreSQL)]
    SERVER --> STORAGE[Supabase Storage]
    DB --> UI
    STORAGE --> UI
```

### Main Components

  -----------------------------------------------------------------------
  Component                           Responsibility
  ----------------------------------- -----------------------------------
  **Next.js App Router**              Application routing, pages,
                                      layouts, and server-rendered
                                      functionality.

  **React**                           Interactive user interface and
                                      client-side components.

  **TypeScript**                      Type definitions and safer
                                      application development.

  **Tailwind CSS**                    Responsive styling and interface
                                      design.

  **Supabase Auth**                   User registration, login, and
                                      authenticated sessions.

  **Supabase PostgreSQL**             Persistent storage for profiles,
                                      receipts, categories, and receipt
                                      items.

  **Supabase Storage**                Storage for receipt and profile
                                      images.

  **Google Gemini API**               AI-assisted interpretation and
                                      extraction of receipt information.

  **Image optimization utilities**    Prepare uploaded images for more
                                      efficient processing and storage.
  -----------------------------------------------------------------------

## Technology Stack

### Frontend

-   Next.js
-   React
-   TypeScript
-   Tailwind CSS
-   Lucide React
-   Sonner for toast notifications

### Backend and Database

-   Next.js server-side functionality and Server Actions
-   Supabase Authentication
-   Supabase PostgreSQL
-   Supabase Storage

### Artificial Intelligence

-   Google Gemini API through the `@google/genai` SDK
-   Configurable Gemini model through the `GEMINI_MODEL` environment
    variable
-   Structured JSON output guided by a receipt extraction schema

### Development Tools

-   Node.js
-   npm
-   Git and GitHub
-   Visual Studio Code or another compatible code editor

## Database Overview

The database is designed around authenticated users and their receipt
records.

### `profiles`

Stores user profile information.

  Column         Purpose
  -------------- -----------------------------------------
  `id`           User ID linked to `auth.users`.
  `email`        User email address.
  `full_name`    User's display name.
  `avatar_url`   Profile image URL or stored image path.
  `created_at`   Profile creation timestamp.
  `updated_at`   Last profile update timestamp.

### `receipts`

Stores the main receipt and transaction record.

  -----------------------------------------------------------------------
  Column                              Purpose
  ----------------------------------- -----------------------------------
  `id`                                Unique receipt ID.

  `user_id`                           Owner of the receipt.

  `category_id`                       Optional expense category.

  `merchant_name`                     Merchant or business name.

  `merchant_address`                  Merchant address.

  `receipt_number`                    Receipt or transaction number.

  `receipt_date`                      Transaction date.

  `currency_code`                     Three-letter currency code.

  `subtotal`                          Transaction subtotal.

  `tax_amount`                        Tax amount.

  `discount_amount`                   Discount amount.

  `total_amount`                      Final transaction amount.

  `payment_method`                    Payment method.

  `image_path`                        Stored receipt image path.

  `image_hash`                        Optional image hash used for
                                      duplicate-related processing.

  `source`                            Receipt input source: camera,
                                      upload, or manual.

  `extraction_status`                 Extraction state.

  `verification_status`               Record review status.

  `notes`                             Optional user notes.

  `extraction_metadata`               Additional extraction metadata in
                                      JSON format.

  `created_at` / `updated_at`         Record timestamps.
  -----------------------------------------------------------------------

### `receipt_items`

Stores individual purchased items associated with a receipt.

  Column          Purpose
  --------------- -----------------------------
  `id`            Unique item ID.
  `receipt_id`    Parent receipt ID.
  `item_name`     Purchased item description.
  `quantity`      Purchased quantity.
  `unit_price`    Price per unit.
  `total_price`   Total price for the item.
  `created_at`    Item creation timestamp.

### `categories`

Stores expense categories used to organize receipt records. Categories
may include system-provided categories and user-owned categories,
depending on the database configuration.

## Storage and Data Protection

ReceiptScan AI uses separate storage purposes for receipt images and
profile images.

### Receipt Images

The `receipt-images` bucket is configured as **private**. Receipt image
access should be restricted to authenticated users who own the
corresponding storage path or record.

A typical storage path uses the authenticated user's ID as its first
folder:

``` text
receipt-images/
└── USER_ID/
    └── receipt-file.webp
```

### Profile Images

The `profile-images` bucket is intended for profile photos that can be
displayed publicly, including in the application header.

A typical storage path uses the authenticated user's ID:

``` text
profile-images/
└── USER_ID/
    └── avatar.webp
```

Public visibility means the image can be viewed without the same private
access restriction used for receipt images. Upload, update, and delete
permissions should still be controlled through appropriate storage
policies.

### Security Practices

-   Keep API keys in environment variables.
-   Do not expose the Gemini API key in browser-side code.
-   Use Supabase authentication to identify the current user.
-   Apply Row Level Security (RLS) to user-owned database records.
-   Restrict private receipt storage operations to the receipt owner.
-   Validate uploaded file types and file sizes on the server.
-   Avoid placing passwords, API keys, recovery codes, or other secrets
    in source control.
-   Do not treat AI-extracted information as automatically verified
    financial data.

**Important:** Security depends on the actual Supabase RLS policies,
Storage policies, server-side authorization checks, and deployment
configuration. Review these before deploying the application publicly.

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Install the following:

-   Node.js (use a version compatible with the installed Next.js
    version)
-   npm
-   A Supabase project
-   A Google Gemini API key
-   Git

### 1. Clone the Repository

Replace the placeholder with your actual repository URL.

``` bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd YOUR_REPOSITORY
```

### 2. Install Dependencies

``` bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

``` env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key

# Google Gemini
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODELS=gemini-3.5-flash
```

Use the exact environment variable names expected by the project's
Supabase client configuration. The model value should match a model
available to the configured Gemini API account.

`GEMINI_FALLBACK_MODELS` is optional. It accepts a comma-separated list
of models that are tried in order when the primary model is retired
(`404`) or temporarily at capacity (`503` / `RESOURCE_EXHAUSTED`).

**Never commit `.env.local` or real credentials to GitHub.**

### 4. Configure Supabase

In your Supabase project:

1.  Create or configure the required database tables.
2.  Configure the `profiles`, `receipts`, `receipt_items`, and
    `categories` tables.
3.  Configure the required foreign keys, indexes, and database triggers.
4.  Enable and test Row Level Security policies.
5.  Create the `receipt-images` bucket as private.
6.  Create the `profile-images` bucket with the intended public-read
    behavior.
7.  Configure upload, read, update, and delete policies according to the
    application's ownership rules.
8.  Confirm that the application uses the correct bucket names and
    storage paths.

Use the SQL migrations or SQL scripts maintained with the project as the
source of truth for the current schema and policies.

### 5. Run the Development Server

``` bash
npm run dev
```

Open:

``` text
http://localhost:3000
```

### 6. Create a Production Build

``` bash
npm run build
```

Start the production server using:

``` bash
npm run start
```

Check `package.json` for the exact scripts supported by the current
project.

## Suggested Project Structure

The following is a high-level guide to the organization of the
application. Actual filenames may differ as the project evolves.

``` text
receiptscan-ai/
├── app/
│   ├── auth/
│   │   ├── login/
│   │   └── register/
│   ├── users/
│   │   ├── dashboard/
│   │   ├── expenses/
│   │   ├── history/
│   │   ├── profile/
│   │   ├── scan/
│   │   └── layout.tsx
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── auth/
│   ├── layout/
│   └── users/
│       ├── dashboard/
│       ├── expenses/
│       ├── history/
│       ├── profile/
│       └── scan/
├── lib/
│   ├── ai/
│   │   ├── gemini.ts
│   │   ├── receipt-extractor.ts
│   │   ├── receipt-prompt.ts
│   │   └── receipt-schema.ts
│   ├── image/
│   └── supabase/
├── public/
├── .env.local
├── .gitignore
├── next.config.ts
├── package.json
└── README.md
```

## AI Extraction and Accuracy

ReceiptScan AI uses a structured extraction approach to make the AI
response easier to validate and store.

The receipt extraction process is guided by a prompt and a response
schema. The schema defines the expected fields for merchant information,
transaction information, financial amounts, tax details, purchased
items, and extraction quality.

### Important Accuracy Considerations

AI extraction may be affected by:

-   Blurry or low-resolution images.
-   Poor lighting or shadows.
-   Glare from glossy receipt paper.
-   Cropped receipt edges.
-   Faded thermal printing.
-   Unusual receipt layouts.
-   Handwritten or unclear information.
-   Different date and currency formats.

The application should preserve uncertainty instead of silently guessing
missing values. Users should check important amounts, dates, and item
details before using the extracted information for financial decisions.

## Limitations

-   Extraction quality depends on the readability and completeness of
    the receipt image.
-   Different merchants use different receipt layouts, so extraction
    results may vary.
-   AI-generated fields can contain mistakes and require human review.
-   Gemini API access, rate limits, model availability, and usage costs
    depend on the Google AI account and selected model.
-   Image upload and storage are subject to configured file-size limits
    and supported formats.
-   Dashboard totals are only as complete as the receipt records saved
    in the database.
-   The application should not be treated as a certified accounting,
    auditing, or tax-compliance system.

## Future Enhancements

Potential improvements for future versions include:

-   More robust receipt image preprocessing and quality detection.
-   Better extraction handling for different receipt layouts and
    languages.
-   Improved item-level expense categorization.
-   Advanced expense analytics and monthly reports.
-   Budget tracking with spending alerts.
-   Export of expense records to CSV, Excel, or PDF.
-   Receipt search by merchant, date, amount, or item.
-   Duplicate receipt detection and clearer duplicate warnings.
-   Improved accessibility and mobile scanning experience.
-   More comprehensive automated testing and monitoring.

These are development possibilities, not a guarantee that the features
are already implemented.

## Development and Contribution

If you are contributing to the project:

1.  Create a separate branch for your changes.
2.  Keep changes focused and organized.
3.  Use clear, descriptive commit messages.
4.  Do not commit environment files, credentials, or recovery codes.
5.  Run the project's available checks before submitting changes.
6.  Test authentication, receipt uploads, extraction, saving, and record
    retrieval when modifying those workflows.

Suggested commit message conventions:

``` bash
git add path/to/file.tsx
git commit -m "feat(history): add receipt history interface"

git add path/to/file.tsx
git commit -m "fix(scan): handle receipt image extraction errors"

git add path/to/file.tsx
git commit -m "refactor(profile): simplify avatar upload handling"
```

## Privacy Notice

Receipt images and transaction records may contain personal or financial
information. Users should only upload receipts they are authorized to
process.

The project should clearly explain what information is collected, how
receipt images are stored, which images are publicly accessible, and how
users can request deletion of their information.

Before production deployment, review the application's privacy notice,
terms of service, data retention practices, and applicable privacy
requirements.

## License

No license has been specified in this README.

If this project will be distributed publicly, add an appropriate
`LICENSE` file and update this section. Without an explicit license,
others should not assume they have permission to reuse, modify, or
redistribute the source code.

------------------------------------------------------------------------

::: {align="center"}
### ReceiptScan AI

**Scan. Organize. Understand.**

Made to make everyday receipt management simpler.

![Last
updated](https://img.shields.io/badge/Documentation-README-111827)
:::
