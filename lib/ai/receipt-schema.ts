
export type ReceiptExtraction = {
  merchant: {
    name: string | null;
    branch: string | null;
    address: string | null;
    contact_number: string | null;
    tin: string | null;
    receipt_number: string | null;
  };
  transaction: {
    date: string | null;
    time: string | null;
    currency_code: string | null;
    payment_method: string | null;
  };
  amounts: {
    subtotal: number | null;
    tax_amount: number | null;
    discount_amount: number | null;
    service_charge: number | null;
    delivery_fee: number | null;
    total_amount: number | null;
    amount_paid: number | null;
    change: number | null;
  };
  tax_details: {
    vatable_sales: number | null;
    vat_amount: number | null;
    vat_exempt_sales: number | null;
    zero_rated_sales: number | null;
  };
  items: {
    item_name: string;
    quantity: number | null;
    unit_price: number | null;
    total_price: number | null;
  }[];
  quality: {
    overall_confidence: number;
    confidence_by_field: {
      merchant: number;
      date: number;
      currency: number;
      amounts: number;
      items: number;
    };
    image_quality: "good" | "fair" | "poor" | "unreadable";
    arithmetic_consistent: boolean | null;
    warnings: string[];
  };
};

const nullableNumber = {
  anyOf: [
    { type: "number" },
    { type: "null" },
  ],
};

const nullableString = {
  anyOf: [
    { type: "string" },
    { type: "null" },
  ],
};

export const RECEIPT_RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    merchant: {
      type: "object",
      additionalProperties: false,
      properties: {
        name: nullableString,
        branch: nullableString,
        address: nullableString,
        contact_number: nullableString,
        tin: nullableString,
        receipt_number: nullableString,
      },
      required: [
        "name",
        "branch",
        "address",
        "contact_number",
        "tin",
        "receipt_number",
      ],
    },
    transaction: {
      type: "object",
      additionalProperties: false,
      properties: {
        date: nullableString,
        time: nullableString,
        currency_code: nullableString,
        payment_method: nullableString,
      },
      required: [
        "date",
        "time",
        "currency_code",
        "payment_method",
      ],
    },
    amounts: {
      type: "object",
      additionalProperties: false,
      properties: {
        subtotal: nullableNumber,
        tax_amount: nullableNumber,
        discount_amount: nullableNumber,
        service_charge: nullableNumber,
        delivery_fee: nullableNumber,
        total_amount: nullableNumber,
        amount_paid: nullableNumber,
        change: nullableNumber,
      },
      required: [
        "subtotal",
        "tax_amount",
        "discount_amount",
        "service_charge",
        "delivery_fee",
        "total_amount",
        "amount_paid",
        "change",
      ],
    },
    tax_details: {
      type: "object",
      additionalProperties: false,
      properties: {
        vatable_sales: nullableNumber,
        vat_amount: nullableNumber,
        vat_exempt_sales: nullableNumber,
        zero_rated_sales: nullableNumber,
      },
      required: [
        "vatable_sales",
        "vat_amount",
        "vat_exempt_sales",
        "zero_rated_sales",
      ],
    },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          item_name: { type: "string" },
          quantity: nullableNumber,
          unit_price: nullableNumber,
          total_price: nullableNumber,
        },
        required: [
          "item_name",
          "quantity",
          "unit_price",
          "total_price",
        ],
      },
    },
    quality: {
      type: "object",
      additionalProperties: false,
      properties: {
        overall_confidence: {
          type: "number",
          minimum: 0,
          maximum: 1,
        },
        confidence_by_field: {
          type: "object",
          additionalProperties: false,
          properties: {
            merchant: { type: "number", minimum: 0, maximum: 1 },
            date: { type: "number", minimum: 0, maximum: 1 },
            currency: { type: "number", minimum: 0, maximum: 1 },
            amounts: { type: "number", minimum: 0, maximum: 1 },
            items: { type: "number", minimum: 0, maximum: 1 },
          },
          required: [
            "merchant",
            "date",
            "currency",
            "amounts",
            "items",
          ],
        },
        image_quality: {
          type: "string",
          enum: ["good", "fair", "poor", "unreadable"],
        },
        arithmetic_consistent: {
          anyOf: [
            { type: "boolean" },
            { type: "null" },
          ],
        },
        warnings: {
          type: "array",
          items: { type: "string" },
        },
      },
      required: [
        "overall_confidence",
        "confidence_by_field",
        "image_quality",
        "arithmetic_consistent",
        "warnings",
      ],
    },
  },
  required: [
    "merchant",
    "transaction",
    "amounts",
    "tax_details",
    "items",
    "quality",
  ],
};
