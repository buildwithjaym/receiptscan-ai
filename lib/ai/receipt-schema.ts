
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
      transaction_date: number;
      currency: number;
      amounts: number;
      items: number;
    };
    image_quality: string;
    arithmetic_consistent: boolean | null;
    warnings: string[];
  };
};

const nullableString = {
  anyOf: [
    { type: "string" },
    { type: "null" },
  ],
} as const;

const nullableNumber = {
  anyOf: [
    { type: "number" },
    { type: "null" },
  ],
} as const;

const confidence = {
  type: "number",
  minimum: 0,
  maximum: 1,
} as const;

export const RECEIPT_RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    merchant: {
      type: "object",
      additionalProperties: false,
      properties: {
        name: {
          ...nullableString,
          description: "Actual merchant or business name printed on the receipt.",
        },
        branch: {
          ...nullableString,
          description: "Branch or store location name, if printed.",
        },
        address: {
          ...nullableString,
          description: "Merchant's printed business address.",
        },
        contact_number: {
          ...nullableString,
          description: "Merchant's printed contact number.",
        },
        tin: {
          ...nullableString,
          description: "Merchant's printed tax identification number.",
        },
        receipt_number: {
          ...nullableString,
          description: "Printed receipt, invoice, or official transaction number.",
        },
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
        date: {
          ...nullableString,
          description: "Transaction date in YYYY-MM-DD format.",
        },
        time: {
          ...nullableString,
          description: "Printed transaction time.",
        },
        currency_code: {
          ...nullableString,
          description: "Three-letter ISO 4217 currency code.",
        },
        payment_method: {
          ...nullableString,
          description: "Identified payment method, such as Cash, GCash, Maya, or Card.",
        },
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
        subtotal: {
          ...nullableNumber,
          description: "Printed subtotal before applicable adjustments.",
        },
        tax_amount: {
          ...nullableNumber,
          description: "Printed total tax amount.",
        },
        discount_amount: {
          ...nullableNumber,
          description: "Printed total discount amount.",
        },
        service_charge: {
          ...nullableNumber,
          description: "Printed service charge.",
        },
        delivery_fee: {
          ...nullableNumber,
          description: "Printed delivery or shipping fee.",
        },
        total_amount: {
          ...nullableNumber,
          description: "Final printed transaction amount payable.",
        },
        amount_paid: {
          ...nullableNumber,
          description: "Amount actually tendered by the customer.",
        },
        change: {
          ...nullableNumber,
          description: "Printed change returned to the customer.",
        },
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
        vatable_sales: {
          ...nullableNumber,
          description: "Printed VATable sales amount.",
        },
        vat_amount: {
          ...nullableNumber,
          description: "Printed VAT amount.",
        },
        vat_exempt_sales: {
          ...nullableNumber,
          description: "Printed VAT-exempt sales amount.",
        },
        zero_rated_sales: {
          ...nullableNumber,
          description: "Printed zero-rated sales amount.",
        },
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
          item_name: {
            type: "string",
            description: "Original printed product or service description.",
          },
          quantity: {
            ...nullableNumber,
            description: "Printed item quantity.",
          },
          unit_price: {
            ...nullableNumber,
            description: "Printed price per unit.",
          },
          total_price: {
            ...nullableNumber,
            description: "Printed total price for this item.",
          },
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
        overall_confidence: confidence,

        confidence_by_field: {
          type: "object",
          additionalProperties: false,
          properties: {
            merchant: confidence,
            transaction_date: confidence,
            currency: confidence,
            amounts: confidence,
            items: confidence,
          },
          required: [
            "merchant",
            "transaction_date",
            "currency",
            "amounts",
            "items",
          ],
        },

        image_quality: {
          type: "string",
          description: "Description of image readability, lighting, sharpness, and cropping.",
        },

        arithmetic_consistent: {
          anyOf: [
            { type: "boolean" },
            { type: "null" },
          ],
        },

        warnings: {
          type: "array",
          items: {
            type: "string",
          },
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
} as const;
