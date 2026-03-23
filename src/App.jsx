import { useState } from "react";

const features = [
  {
    part: "Part 1: Core Accounting",
    items: [
      {
        id: "coa",
        name: "1. Chart of Accounts",
        useCase: {
          actors: ["Admin", "Accountant"],
          useCases: [
            "View all accounts grouped by type",
            "Create new account (Number, Name, Type, Sub-Type)",
            "Set opening balance",
            "Edit existing account",
            "Deactivate account",
          ],
          relationships: [
            { from: "Admin", to: "Create new account (Number, Name, Type, Sub-Type)" },
            { from: "Admin", to: "Edit existing account" },
            { from: "Accountant", to: "View all accounts grouped by type" },
            { from: "Accountant", to: "Create new account (Number, Name, Type, Sub-Type)" },
          ],
          notes: "COA is the master index of all financial accounts. 5 types: Assets (1000-1999), Liabilities (2000-2999), Equity (3000-3999), Revenue (4000-4999), Expenses (5000-7999).",
        },
        classDiagram: {
          classes: [
            {
              name: "Account",
              attrs: ["accountNumber: Int", "name: String", "type: AccountType", "subType: String", "openingBalance: Decimal", "currentBalance: Decimal", "isActive: Boolean", "createdAt: DateTime"],
              methods: ["getRunningBalance()", "getTransactions(dateRange)", "activate()", "deactivate()"],
            },
            {
              name: "AccountType",
              attrs: ["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "Account", to: "AccountType", type: "uses", label: "has type" },
          ],
        },
        activity: {
          title: "Create New Account",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to More → Chart of Accounts" },
            { id: "tap", type: "action", label: "Tap '+ Add'" },
            { id: "enter", type: "action", label: "Enter Account Number (follow numbering convention)" },
            { id: "name", type: "action", label: "Enter Account Name & select Type" },
            { id: "sub", type: "action", label: "Select Sub-Type" },
            { id: "bal", type: "action", label: "Set Opening Balance" },
            { id: "valid", type: "decision", label: "Valid number range for type?" },
            { id: "save", type: "action", label: "Save Account" },
            { id: "avail", type: "action", label: "Account available for Journal Entries & Transactions" },
            { id: "fix", type: "action", label: "Fix account number to match type range" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },
            { from: "nav", to: "tap" },
            { from: "tap", to: "enter" },
            { from: "enter", to: "name" },
            { from: "name", to: "sub" },
            { from: "sub", to: "bal" },
            { from: "bal", to: "valid" },
            { from: "valid", to: "save", label: "Yes" },
            { from: "valid", to: "fix", label: "No" },
            { from: "fix", to: "enter" },
            { from: "save", to: "avail" },
            { from: "avail", to: "end" },
          ],
        },
      },
      {
        id: "gl",
        name: "2. General Ledger",
        useCase: {
          actors: ["Admin", "Accountant"],
          useCases: [
            "View all transactions chronologically",
            "Filter by date range",
            "Filter by specific account",
            "View transaction detail / journal entry",
            "Investigate account balance",
          ],
          relationships: [
            { from: "Accountant", to: "View all transactions chronologically" },
            { from: "Accountant", to: "Filter by date range" },
            { from: "Admin", to: "Investigate account balance" },
          ],
          notes: "The GL is the master record of ALL financial transactions. Shows Date, Reference, Description, Account, Debit, Credit, Running Balance for each entry.",
        },
        classDiagram: {
          classes: [
            {
              name: "GeneralLedger",
              attrs: ["entries: List<LedgerEntry>"],
              methods: ["getEntriesByDateRange(start, end)", "getEntriesByAccount(accountId)", "getRunningBalance(accountId)", "search(query)"],
            },
            {
              name: "LedgerEntry",
              attrs: ["date: DateTime", "referenceNumber: String", "description: String", "account: Account", "debitAmount: Decimal", "creditAmount: Decimal", "runningBalance: Decimal", "journalEntry: JournalEntry"],
              methods: ["getDetail()"],
            },
          ],
          relations: [
            { from: "GeneralLedger", to: "LedgerEntry", type: "contains", label: "1..*" },
            { from: "LedgerEntry", to: "Account", type: "uses", label: "references" },
          ],
        },
        activity: {
          title: "Investigate Account Balance",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to More → General Ledger" },
            { id: "filter", type: "action", label: "Filter by Account (e.g., 1000-Cash)" },
            { id: "date", type: "action", label: "Set Date Range (This Month, Quarter, Custom)" },
            { id: "view", type: "action", label: "View deposits (credits) and payments (debits)" },
            { id: "check", type: "decision", label: "Need more detail?" },
            { id: "tap", type: "action", label: "Tap row to see full journal entry" },
            { id: "review", type: "action", label: "Review running balance column" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },
            { from: "nav", to: "filter" },
            { from: "filter", to: "date" },
            { from: "date", to: "view" },
            { from: "view", to: "check" },
            { from: "check", to: "tap", label: "Yes" },
            { from: "check", to: "review", label: "No" },
            { from: "tap", to: "review" },
            { from: "review", to: "end" },
          ],
        },
      },
      {
        id: "je",
        name: "3. Journal Entries",
        useCase: {
          actors: ["Admin", "Accountant", "System"],
          useCases: [
            "Create new journal entry",
            "Add debit/credit line items",
            "Validate balance (Debits = Credits)",
            "Save as Draft",
            "Post entry (finalize)",
            "Auto-generate from invoices/bills/payments",
          ],
          relationships: [
            { from: "Accountant", to: "Create new journal entry" },
            { from: "System", to: "Auto-generate from invoices/bills/payments" },
            { from: "System", to: "Validate balance (Debits = Credits)" },
          ],
          notes: "Foundation of double-entry bookkeeping. Every transaction must have Total Debits = Total Credits. Entries can have 2+ lines.",
        },
        classDiagram: {
          classes: [
            {
              name: "JournalEntry",
              attrs: ["id: String (JE-XXX)", "date: DateTime", "reference: String", "memo: String", "status: EntryStatus", "lines: List<JournalLine>"],
              methods: ["addLine(account, debit, credit)", "isBalanced(): Boolean", "getTotalDebits()", "getTotalCredits()", "post()", "saveDraft()"],
            },
            {
              name: "JournalLine",
              attrs: ["account: Account", "debitAmount: Decimal", "creditAmount: Decimal", "description: String"],
              methods: [],
            },
            {
              name: "EntryStatus",
              attrs: ["DRAFT", "POSTED"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "JournalEntry", to: "JournalLine", type: "contains", label: "2..*" },
            { from: "JournalEntry", to: "EntryStatus", type: "uses", label: "has" },
            { from: "JournalLine", to: "Account", type: "uses", label: "debits/credits" },
          ],
        },
        activity: {
          title: "Create & Post Journal Entry",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to More → Journal Entries → + New" },
            { id: "header", type: "action", label: "Enter Date, Reference (auto JE-XXX), Memo" },
            { id: "line1", type: "action", label: "Add Line 1: Select Account, enter Debit OR Credit" },
            { id: "line2", type: "action", label: "Add Line 2: Select Account, enter offsetting amount" },
            { id: "more", type: "decision", label: "More lines needed?" },
            { id: "addmore", type: "action", label: "Add additional line" },
            { id: "check", type: "decision", label: "Total Debits = Total Credits?" },
            { id: "fix", type: "action", label: "Adjust amounts until balanced" },
            { id: "action", type: "decision", label: "Save as Draft or Post?" },
            { id: "draft", type: "action", label: "Save as Draft (editable)" },
            { id: "post", type: "action", label: "Post Entry (finalized, updates GL)" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },
            { from: "nav", to: "header" },
            { from: "header", to: "line1" },
            { from: "line1", to: "line2" },
            { from: "line2", to: "more" },
            { from: "more", to: "addmore", label: "Yes" },
            { from: "addmore", to: "more" },
            { from: "more", to: "check", label: "No" },
            { from: "check", to: "fix", label: "No" },
            { from: "fix", to: "check" },
            { from: "check", to: "action", label: "Yes ✓" },
            { from: "action", to: "draft", label: "Draft" },
            { from: "action", to: "post", label: "Post" },
            { from: "draft", to: "end" },
            { from: "post", to: "end" },
          ],
        },
      },
    ],
  },
  {
    part: "Part 2: Accounts Receivable",
    items: [
      {
        id: "cust",
        name: "4. Customer Management",
        useCase: {
          actors: ["Admin", "Sales Staff"],
          useCases: [
            "View customer list with balances",
            "Create new customer",
            "Set credit limit & payment terms",
            "View customer invoice/payment history",
            "Edit customer details",
          ],
          relationships: [
            { from: "Admin", to: "Create new customer" },
            { from: "Admin", to: "Set credit limit & payment terms" },
            { from: "Sales Staff", to: "View customer list with balances" },
            { from: "Sales Staff", to: "View customer invoice/payment history" },
          ],
          notes: "Customers buy goods/services on credit. Payment terms: Net 15, Net 30, Net 45, Due on Receipt, 2/10 Net 30. Tracks current balance & lifetime purchases.",
        },
        classDiagram: {
          classes: [
            {
              name: "Customer",
              attrs: ["name: String", "company: String", "email: String", "phone: String", "billingAddress: Address", "shippingAddress: Address", "creditLimit: Decimal", "paymentTerms: PaymentTerms", "currentBalance: Decimal", "totalPurchases: Decimal"],
              methods: ["getInvoices()", "getPayments()", "getBalanceHistory()", "isOverCreditLimit()"],
            },
            {
              name: "PaymentTerms",
              attrs: ["NET_15", "NET_30", "NET_45", "DUE_ON_RECEIPT", "TWO_TEN_NET_30"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "Customer", to: "PaymentTerms", type: "uses", label: "has" },
            { from: "Customer", to: "Invoice", type: "contains", label: "0..*" },
          ],
        },
        activity: {
          title: "Create Customer & First Invoice Flow",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to More → Customers" },
            { id: "add", type: "action", label: "Tap '+ Add'" },
            { id: "info", type: "action", label: "Enter Name, Company, Email, Phone" },
            { id: "addr", type: "action", label: "Enter Billing & Shipping Addresses" },
            { id: "terms", type: "action", label: "Set Credit Limit & Payment Terms" },
            { id: "save", type: "action", label: "Save Customer" },
            { id: "avail", type: "action", label: "Customer available for Invoices" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },
            { from: "nav", to: "add" },
            { from: "add", to: "info" },
            { from: "info", to: "addr" },
            { from: "addr", to: "terms" },
            { from: "terms", to: "save" },
            { from: "save", to: "avail" },
            { from: "avail", to: "end" },
          ],
        },
      },
      {
        id: "inv",
        name: "5. Invoicing System",
        useCase: {
          actors: ["Admin", "Accountant", "System"],
          useCases: [
            "Create new invoice",
            "Add line items (Qty, Rate, Tax)",
            "Apply discounts",
            "Save as Draft / Send to customer",
            "Auto-generate journal entry (DR: AR, CR: Revenue + Tax)",
            "Track invoice status",
            "Void invoice (reversing entry)",
          ],
          relationships: [
            { from: "Admin", to: "Create new invoice" },
            { from: "System", to: "Auto-generate journal entry (DR: AR, CR: Revenue + Tax)" },
            { from: "Admin", to: "Void invoice (reversing entry)" },
          ],
          notes: "Statuses: Draft → Sent → Partially Paid → Paid (also Overdue, Void). Creating an invoice auto-debits AR and credits Revenue + Sales Tax Payable.",
        },
        classDiagram: {
          classes: [
            {
              name: "Invoice",
              attrs: ["invoiceNumber: String (INV-YYYY-XXXX)", "customer: Customer", "invoiceDate: Date", "dueDate: Date", "lineItems: List<LineItem>", "subtotal: Decimal", "taxAmount: Decimal", "discount: Decimal", "totalAmount: Decimal", "status: InvoiceStatus", "notes: String"],
              methods: ["addLineItem()", "calculateTotals()", "send()", "applyPayment()", "void()", "markOverdue()"],
            },
            {
              name: "LineItem",
              attrs: ["description: String", "quantity: Int", "unitPrice: Decimal", "taxRate: Decimal", "lineTotal: Decimal"],
              methods: ["calculateTotal()"],
            },
            {
              name: "InvoiceStatus",
              attrs: ["DRAFT", "SENT", "PARTIALLY_PAID", "PAID", "OVERDUE", "VOID"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "Invoice", to: "LineItem", type: "contains", label: "1..*" },
            { from: "Invoice", to: "Customer", type: "uses", label: "billed to" },
            { from: "Invoice", to: "InvoiceStatus", type: "uses", label: "has" },
            { from: "Invoice", to: "JournalEntry", type: "creates", label: "auto-generates" },
          ],
        },
        activity: {
          title: "Create & Send Invoice",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to Transactions → Invoices → + New" },
            { id: "cust", type: "action", label: "Select Customer from dropdown" },
            { id: "dates", type: "action", label: "Set Invoice Date & Due Date (auto from terms)" },
            { id: "line", type: "action", label: "Add Line Item: Description, Qty, Rate, Tax Rate" },
            { id: "calc", type: "action", label: "System auto-calculates line total" },
            { id: "more", type: "decision", label: "More line items?" },
            { id: "addline", type: "action", label: "Add another line item" },
            { id: "disc", type: "decision", label: "Apply discount?" },
            { id: "setdisc", type: "action", label: "Enter discount (% or fixed)" },
            { id: "review", type: "action", label: "Review: Subtotal, Tax, Discount, Grand Total" },
            { id: "action", type: "decision", label: "Save Draft or Send?" },
            { id: "draft", type: "action", label: "Save as Draft" },
            { id: "send", type: "action", label: "Send to Customer" },
            { id: "je", type: "action", label: "System creates JE: DR AR, CR Revenue + Tax Payable" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },
            { from: "nav", to: "cust" },
            { from: "cust", to: "dates" },
            { from: "dates", to: "line" },
            { from: "line", to: "calc" },
            { from: "calc", to: "more" },
            { from: "more", to: "addline", label: "Yes" },
            { from: "addline", to: "calc" },
            { from: "more", to: "disc", label: "No" },
            { from: "disc", to: "setdisc", label: "Yes" },
            { from: "disc", to: "review", label: "No" },
            { from: "setdisc", to: "review" },
            { from: "review", to: "action" },
            { from: "action", to: "draft", label: "Draft" },
            { from: "action", to: "send", label: "Send" },
            { from: "draft", to: "end" },
            { from: "send", to: "je" },
            { from: "je", to: "end" },
          ],
        },
      },
      {
        id: "est",
        name: "6. Estimates & Sales Orders",
        useCase: {
          actors: ["Admin", "Sales Staff", "Customer"],
          useCases: [
            "Create estimate/quote",
            "Send estimate to customer",
            "Customer accepts/declines",
            "Convert estimate → Invoice",
            "Convert estimate → Sales Order",
            "Track Sales Order fulfillment",
            "Create invoice from fulfilled SO",
          ],
          relationships: [
            { from: "Sales Staff", to: "Create estimate/quote" },
            { from: "Customer", to: "Customer accepts/declines" },
            { from: "Admin", to: "Convert estimate → Invoice" },
            { from: "Admin", to: "Track Sales Order fulfillment" },
          ],
          notes: "Estimates have NO accounting impact. Sales Orders track Ordered Qty vs Fulfilled Qty. Useful for backorders and multi-shipment deliveries.",
        },
        classDiagram: {
          classes: [
            {
              name: "Estimate",
              attrs: ["customer: Customer", "items: List<LineItem>", "validityDate: Date", "status: EstimateStatus", "total: Decimal"],
              methods: ["send()", "convertToInvoice()", "convertToSalesOrder()", "markDeclined()", "revise()"],
            },
            {
              name: "SalesOrder",
              attrs: ["customer: Customer", "lines: List<SOLine>", "status: SOStatus", "sourceEstimate: Estimate"],
              methods: ["fulfillItems(qty)", "createInvoice()", "close()"],
            },
            {
              name: "SOLine",
              attrs: ["item: InventoryItem", "orderedQty: Int", "fulfilledQty: Int", "remainingQty: Int"],
              methods: ["fulfill(qty)", "isFulfilled()"],
            },
          ],
          relations: [
            { from: "Estimate", to: "SalesOrder", type: "creates", label: "converts to" },
            { from: "Estimate", to: "Invoice", type: "creates", label: "converts to" },
            { from: "SalesOrder", to: "SOLine", type: "contains", label: "1..*" },
            { from: "SalesOrder", to: "Invoice", type: "creates", label: "generates" },
          ],
        },
        activity: {
          title: "Estimate → Sales Order → Invoice Flow",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "create", type: "action", label: "Create Estimate with customer, items, validity date" },
            { id: "send", type: "action", label: "Send to Customer" },
            { id: "response", type: "decision", label: "Customer response?" },
            { id: "decline", type: "action", label: "Mark Declined (optionally revise)" },
            { id: "direct", type: "decision", label: "Convert to Invoice or Sales Order?" },
            { id: "toinv", type: "action", label: "Convert to Invoice (records sale)" },
            { id: "toso", type: "action", label: "Convert to Sales Order" },
            { id: "deliver", type: "action", label: "Deliver items, mark Fulfilled Qty" },
            { id: "alldone", type: "decision", label: "All items fulfilled?" },
            { id: "soinv", type: "action", label: "Create Invoice for fulfilled items" },
            { id: "close", type: "action", label: "Close Sales Order" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "create" },
            { from: "create", to: "send" },
            { from: "send", to: "response" },
            { from: "response", to: "decline", label: "Declined" },
            { from: "response", to: "direct", label: "Accepted" },
            { from: "decline", to: "end" },
            { from: "direct", to: "toinv", label: "Invoice" },
            { from: "direct", to: "toso", label: "Sales Order" },
            { from: "toinv", to: "end" },
            { from: "toso", to: "deliver" },
            { from: "deliver", to: "alldone" },
            { from: "alldone", to: "deliver", label: "No (partial)" },
            { from: "alldone", to: "soinv", label: "Yes" },
            { from: "soinv", to: "close" },
            { from: "close", to: "end" },
          ],
        },
      },
      {
        id: "pay",
        name: "7. Payment Processing",
        useCase: {
          actors: ["Admin", "Accountant", "System"],
          useCases: [
            "Receive customer payment",
            "Select payment method",
            "Apply to outstanding invoices",
            "Pay in full (oldest first)",
            "Partial payment allocation",
            "Handle overpayment (credit balance)",
            "Auto-update invoice statuses",
          ],
          relationships: [
            { from: "Admin", to: "Receive customer payment" },
            { from: "System", to: "Auto-update invoice statuses" },
            { from: "System", to: "Handle overpayment (credit balance)" },
          ],
          notes: "Journal Entry: DR Cash, CR Accounts Receivable. Payment methods: Cash, Check, Credit Card, Bank Transfer, Other. Overpayments create credit balance for future use.",
        },
        classDiagram: {
          classes: [
            {
              name: "Payment",
              attrs: ["customer: Customer", "date: Date", "method: PaymentMethod", "reference: String", "amount: Decimal", "appliedInvoices: List<PaymentAllocation>", "overpayment: Decimal"],
              methods: ["applyToInvoice(invoice, amount)", "payInFull()", "getUnappliedAmount()", "refund()"],
            },
            {
              name: "PaymentAllocation",
              attrs: ["invoice: Invoice", "appliedAmount: Decimal"],
              methods: [],
            },
            {
              name: "PaymentMethod",
              attrs: ["CASH", "CHECK", "CREDIT_CARD", "BANK_TRANSFER", "OTHER"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "Payment", to: "PaymentAllocation", type: "contains", label: "1..*" },
            { from: "Payment", to: "Customer", type: "uses", label: "from" },
            { from: "PaymentAllocation", to: "Invoice", type: "uses", label: "applied to" },
          ],
        },
        activity: {
          title: "Receive & Apply Customer Payment",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to Transactions → Receive Payment" },
            { id: "cust", type: "action", label: "Select Customer" },
            { id: "details", type: "action", label: "Enter Date, Payment Method, Reference" },
            { id: "amount", type: "action", label: "Enter Payment Amount" },
            { id: "show", type: "action", label: "System shows Outstanding Invoices" },
            { id: "how", type: "decision", label: "Pay in Full or Partial?" },
            { id: "full", type: "action", label: "Auto-apply to oldest invoices first" },
            { id: "manual", type: "action", label: "Manually allocate to selected invoices" },
            { id: "over", type: "decision", label: "Overpayment?" },
            { id: "credit", type: "action", label: "Record credit balance for future use" },
            { id: "save", type: "action", label: "Save — JE: DR Cash, CR AR" },
            { id: "update", type: "action", label: "Invoice statuses updated" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },
            { from: "nav", to: "cust" },
            { from: "cust", to: "details" },
            { from: "details", to: "amount" },
            { from: "amount", to: "show" },
            { from: "show", to: "how" },
            { from: "how", to: "full", label: "Full" },
            { from: "how", to: "manual", label: "Partial" },
            { from: "full", to: "over" },
            { from: "manual", to: "over" },
            { from: "over", to: "credit", label: "Yes" },
            { from: "over", to: "save", label: "No" },
            { from: "credit", to: "save" },
            { from: "save", to: "update" },
            { from: "update", to: "end" },
          ],
        },
      },
      {
        id: "cm",
        name: "8. Credit Memos",
        useCase: {
          actors: ["Admin", "Accountant"],
          useCases: [
            "Create credit memo",
            "Reference original invoice",
            "Add credited line items",
            "Apply credit to other invoices",
            "Refund credit to customer",
          ],
          relationships: [
            { from: "Admin", to: "Create credit memo" },
            { from: "Accountant", to: "Apply credit to other invoices" },
          ],
          notes: "Credit Memo = negative invoice. JE: DR Sales Revenue, CR Accounts Receivable. Used for returns, pricing errors, damaged goods, goodwill.",
        },
        classDiagram: {
          classes: [
            {
              name: "CreditMemo",
              attrs: ["customer: Customer", "originalInvoice: Invoice", "lineItems: List<LineItem>", "reason: String", "totalCredit: Decimal", "status: CreditStatus"],
              methods: ["applyToInvoice(invoice)", "refund()", "getUnappliedCredit()"],
            },
          ],
          relations: [
            { from: "CreditMemo", to: "Customer", type: "uses", label: "issued to" },
            { from: "CreditMemo", to: "Invoice", type: "uses", label: "references / applied to" },
          ],
        },
        activity: {
          title: "Issue Credit Memo",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to Transactions → Credit Memos" },
            { id: "cust", type: "action", label: "Select Customer" },
            { id: "ref", type: "action", label: "Reference original invoice (optional)" },
            { id: "items", type: "action", label: "Add line items being credited" },
            { id: "reason", type: "action", label: "Enter reason for credit" },
            { id: "save", type: "action", label: "Save — JE: DR Revenue, CR AR" },
            { id: "use", type: "decision", label: "Apply credit or refund?" },
            { id: "apply", type: "action", label: "Apply to other outstanding invoices" },
            { id: "refund", type: "action", label: "Refund to customer" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },
            { from: "nav", to: "cust" },
            { from: "cust", to: "ref" },
            { from: "ref", to: "items" },
            { from: "items", to: "reason" },
            { from: "reason", to: "save" },
            { from: "save", to: "use" },
            { from: "use", to: "apply", label: "Apply" },
            { from: "use", to: "refund", label: "Refund" },
            { from: "apply", to: "end" },
            { from: "refund", to: "end" },
          ],
        },
      },
    ],
  },
  {
    part: "Part 3: Accounts Payable",
    items: [
      {
        id: "vendor",
        name: "9. Vendor Management",
        useCase: {
          actors: ["Admin", "Accountant"],
          useCases: [
            "View vendor list with balances owed",
            "Create new vendor",
            "Set payment terms & default expense account",
            "View vendor bills/payments history",
          ],
          relationships: [
            { from: "Admin", to: "Create new vendor" },
            { from: "Accountant", to: "View vendor list with balances owed" },
          ],
          notes: "Vendor tracks WHO you owe and HOW MUCH. When you receive a bill: DR Expense/Asset, CR Accounts Payable.",
        },
        classDiagram: {
          classes: [
            {
              name: "Vendor",
              attrs: ["companyName: String", "contactPerson: String", "email: String", "phone: String", "address: Address", "paymentTerms: PaymentTerms", "taxId: String", "defaultExpenseAccount: Account", "currentBalance: Decimal"],
              methods: ["getBills()", "getPayments()", "getBalanceHistory()"],
            },
          ],
          relations: [
            { from: "Vendor", to: "Bill", type: "contains", label: "0..*" },
            { from: "Vendor", to: "Account", type: "uses", label: "default expense" },
          ],
        },
        activity: {
          title: "Create Vendor",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to More → Vendors → + Add" },
            { id: "info", type: "action", label: "Enter Company Name, Contact, Email, Phone" },
            { id: "addr", type: "action", label: "Enter Address" },
            { id: "terms", type: "action", label: "Set Payment Terms & Tax ID" },
            { id: "acct", type: "action", label: "Set Default Expense Account" },
            { id: "save", type: "action", label: "Save — vendor available for Bills & POs" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },{ from: "nav", to: "info" },{ from: "info", to: "addr" },{ from: "addr", to: "terms" },{ from: "terms", to: "acct" },{ from: "acct", to: "save" },{ from: "save", to: "end" },
          ],
        },
      },
      {
        id: "bills",
        name: "10. Bills & Expenses",
        useCase: {
          actors: ["Admin", "Accountant", "System"],
          useCases: [
            "Record vendor bill",
            "Enter line items with expense accounts",
            "Auto-create JE (DR Expense, CR AP)",
            "Track bill status (Open → Paid)",
          ],
          relationships: [
            { from: "Admin", to: "Record vendor bill" },
            { from: "System", to: "Auto-create JE (DR Expense, CR AP)" },
          ],
          notes: "Bill = invoice FROM vendor TO you. Statuses: Draft, Open, Partially Paid, Paid, Overdue. Each line item maps to an expense/asset account.",
        },
        classDiagram: {
          classes: [
            {
              name: "Bill",
              attrs: ["vendor: Vendor", "billNumber: String", "billDate: Date", "dueDate: Date", "lineItems: List<BillLine>", "totalAmount: Decimal", "status: BillStatus"],
              methods: ["addLine()", "calculateTotal()", "markPaid()", "isOverdue()"],
            },
            {
              name: "BillLine",
              attrs: ["account: Account", "description: String", "amount: Decimal"],
              methods: [],
            },
          ],
          relations: [
            { from: "Bill", to: "BillLine", type: "contains", label: "1..*" },
            { from: "Bill", to: "Vendor", type: "uses", label: "from" },
            { from: "BillLine", to: "Account", type: "uses", label: "expense account" },
          ],
        },
        activity: {
          title: "Record Vendor Bill",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to Transactions → Bills → + New" },
            { id: "vendor", type: "action", label: "Select Vendor" },
            { id: "num", type: "action", label: "Enter Bill Number (from vendor invoice)" },
            { id: "dates", type: "action", label: "Enter Bill Date & Due Date" },
            { id: "line", type: "action", label: "Add Line: Select Expense Account, Description, Amount" },
            { id: "more", type: "decision", label: "More line items?" },
            { id: "addline", type: "action", label: "Add another line" },
            { id: "save", type: "action", label: "Save — JE: DR Expense, CR AP" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },{ from: "nav", to: "vendor" },{ from: "vendor", to: "num" },{ from: "num", to: "dates" },{ from: "dates", to: "line" },{ from: "line", to: "more" },{ from: "more", to: "addline", label: "Yes" },{ from: "addline", to: "line" },{ from: "more", to: "save", label: "No" },{ from: "save", to: "end" },
          ],
        },
      },
      {
        id: "po",
        name: "11. Purchase Orders",
        useCase: {
          actors: ["Admin", "Warehouse Staff", "System"],
          useCases: [
            "Create Purchase Order",
            "Send PO to vendor",
            "Receive items against PO",
            "Track partial vs full receipt",
            "Convert PO to Bill",
            "Update inventory on receipt",
          ],
          relationships: [
            { from: "Admin", to: "Create Purchase Order" },
            { from: "Warehouse Staff", to: "Receive items against PO" },
            { from: "System", to: "Update inventory on receipt" },
          ],
          notes: "POs do NOT create journal entries when created. Accounting happens when goods are RECEIVED and PO is converted to Bill. Tracks Qty On Order in inventory.",
        },
        classDiagram: {
          classes: [
            {
              name: "PurchaseOrder",
              attrs: ["vendor: Vendor", "lines: List<POLine>", "status: POStatus", "sentDate: Date"],
              methods: ["send()", "receiveItems(line, qty)", "convertToBill()", "close()"],
            },
            {
              name: "POLine",
              attrs: ["item: InventoryItem", "orderedQty: Int", "receivedQty: Int", "unitCost: Decimal"],
              methods: ["receive(qty)", "isFullyReceived()"],
            },
            {
              name: "POStatus",
              attrs: ["DRAFT", "SENT", "PARTIALLY_RECEIVED", "FULLY_RECEIVED", "CLOSED"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "PurchaseOrder", to: "POLine", type: "contains", label: "1..*" },
            { from: "PurchaseOrder", to: "Vendor", type: "uses", label: "ordered from" },
            { from: "PurchaseOrder", to: "Bill", type: "creates", label: "converts to" },
            { from: "POLine", to: "InventoryItem", type: "uses", label: "orders" },
          ],
        },
        activity: {
          title: "PO → Receive → Bill Flow",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "create", type: "action", label: "Create PO: Select Vendor, Add Items + Qty" },
            { id: "send", type: "action", label: "Save & Send PO to Vendor" },
            { id: "arrive", type: "action", label: "Goods Arrive — Open PO, tap 'Receive Items'" },
            { id: "enterqty", type: "action", label: "Enter received quantity for each line" },
            { id: "saverecv", type: "action", label: "Save — Received Qty updated" },
            { id: "alldone", type: "decision", label: "Fully received?" },
            { id: "wait", type: "action", label: "Wait for remaining shipment" },
            { id: "convert", type: "action", label: "Tap 'Convert to Bill'" },
            { id: "bill", type: "action", label: "Bill created — JE: DR Inventory, CR AP" },
            { id: "inv", type: "action", label: "Inventory quantities updated" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "create" },{ from: "create", to: "send" },{ from: "send", to: "arrive" },{ from: "arrive", to: "enterqty" },{ from: "enterqty", to: "saverecv" },{ from: "saverecv", to: "alldone" },{ from: "alldone", to: "wait", label: "No" },{ from: "wait", to: "arrive" },{ from: "alldone", to: "convert", label: "Yes" },{ from: "convert", to: "bill" },{ from: "bill", to: "inv" },{ from: "inv", to: "end" },
          ],
        },
      },
      {
        id: "billpay",
        name: "12. Bill Payments & Vendor Credits",
        useCase: {
          actors: ["Admin", "Accountant", "System"],
          useCases: [
            "Pay single bill",
            "Batch pay multiple bills",
            "Select bank account to pay from",
            "Create vendor credit (returns/overcharge)",
            "Apply vendor credit to future bills",
          ],
          relationships: [
            { from: "Admin", to: "Pay single bill" },
            { from: "Admin", to: "Batch pay multiple bills" },
            { from: "Admin", to: "Create vendor credit (returns/overcharge)" },
          ],
          notes: "Paying bill: DR AP, CR Cash. Vendor Credit: DR AP, CR Expense. Batch payments create individual payments per vendor, one bank transaction for total.",
        },
        classDiagram: {
          classes: [
            {
              name: "BillPayment",
              attrs: ["bankAccount: BankAccount", "bills: List<Bill>", "paymentDate: Date", "reference: String", "totalAmount: Decimal"],
              methods: ["payBills()", "createBatchPayment()"],
            },
            {
              name: "VendorCredit",
              attrs: ["vendor: Vendor", "amount: Decimal", "reason: String", "appliedToBills: List<Bill>"],
              methods: ["applyToBill(bill)", "getUnapplied()"],
            },
          ],
          relations: [
            { from: "BillPayment", to: "Bill", type: "uses", label: "pays 1..*" },
            { from: "BillPayment", to: "BankAccount", type: "uses", label: "from" },
            { from: "VendorCredit", to: "Vendor", type: "uses", label: "from" },
          ],
        },
        activity: {
          title: "Pay Bills (Batch)",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to Transactions → Pay Bills" },
            { id: "bank", type: "action", label: "Select Bank Account to pay from" },
            { id: "filter", type: "action", label: "Optionally filter by Vendor" },
            { id: "select", type: "action", label: "Check bills to pay" },
            { id: "date", type: "action", label: "Enter Payment Date & Reference" },
            { id: "confirm", type: "action", label: "Confirm Payment" },
            { id: "je", type: "action", label: "JE: DR AP, CR Cash for each vendor" },
            { id: "status", type: "action", label: "Bills marked Paid, AP & Cash updated" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },{ from: "nav", to: "bank" },{ from: "bank", to: "filter" },{ from: "filter", to: "select" },{ from: "select", to: "date" },{ from: "date", to: "confirm" },{ from: "confirm", to: "je" },{ from: "je", to: "status" },{ from: "status", to: "end" },
          ],
        },
      },
    ],
  },
  {
    part: "Part 4: Inventory Management",
    items: [
      {
        id: "invitem",
        name: "13. Inventory Items",
        useCase: {
          actors: ["Admin", "Warehouse Staff"],
          useCases: [
            "View all items with stock levels",
            "Filter: In Stock, Low Stock, Out of Stock",
            "Create new inventory item (SKU, cost, price)",
            "Set reorder point & reorder quantity",
            "Monitor reorder alerts on Dashboard",
            "Select cost method (FIFO/LIFO/Average)",
          ],
          relationships: [
            { from: "Admin", to: "Create new inventory item (SKU, cost, price)" },
            { from: "Admin", to: "Select cost method (FIFO/LIFO/Average)" },
            { from: "Warehouse Staff", to: "View all items with stock levels" },
          ],
          notes: "Inventory is a Balance Sheet asset. Buy: DR Inventory, CR Cash/AP. Sell: DR COGS, CR Inventory. Tracks On Hand, On Order, Committed, Available quantities.",
        },
        classDiagram: {
          classes: [
            {
              name: "InventoryItem",
              attrs: ["sku: String", "name: String", "description: String", "category: String", "unitOfMeasure: String", "costMethod: CostMethod", "unitCost: Decimal", "sellingPrice: Decimal", "qtyOnHand: Int", "qtyOnOrder: Int", "qtyCommitted: Int", "availableQty: Int", "reorderPoint: Int", "reorderQty: Int"],
              methods: ["adjustQuantity()", "isLowStock()", "getAvailable()", "calculateCOGS()"],
            },
            {
              name: "CostMethod",
              attrs: ["FIFO", "LIFO", "AVERAGE_COST"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "InventoryItem", to: "CostMethod", type: "uses", label: "valued by" },
          ],
        },
        activity: {
          title: "Create Inventory Item",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to Inventory Tab → + Add Item" },
            { id: "sku", type: "action", label: "Enter SKU, Name, Description, Category" },
            { id: "unit", type: "action", label: "Set Unit of Measure & Cost Method" },
            { id: "cost", type: "action", label: "Enter Unit Cost & Selling Price" },
            { id: "qty", type: "action", label: "Enter Opening Quantity" },
            { id: "reorder", type: "action", label: "Set Reorder Point & Reorder Quantity" },
            { id: "save", type: "action", label: "Save — item available for POs, Invoices, Delivery" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },{ from: "nav", to: "sku" },{ from: "sku", to: "unit" },{ from: "unit", to: "cost" },{ from: "cost", to: "qty" },{ from: "qty", to: "reorder" },{ from: "reorder", to: "save" },{ from: "save", to: "end" },
          ],
        },
      },
      {
        id: "stockadj",
        name: "14. Stock Adjustments & Physical Counts",
        useCase: {
          actors: ["Admin", "Warehouse Staff", "System"],
          useCases: [
            "Adjust single item quantity",
            "Select adjustment reason",
            "Initiate Physical Count",
            "Generate Count Worksheet",
            "Enter actual count quantities",
            "Review variances",
            "Adjust All variances at once",
          ],
          relationships: [
            { from: "Warehouse Staff", to: "Enter actual count quantities" },
            { from: "Admin", to: "Adjust All variances at once" },
            { from: "System", to: "Generate Count Worksheet" },
          ],
          notes: "Adjustments: DR/CR Inventory, CR/DR Inventory Adjustment Expense. Reasons: Physical Count, Damage, Theft. Regular cycle counting recommended.",
        },
        classDiagram: {
          classes: [
            {
              name: "StockAdjustment",
              attrs: ["item: InventoryItem", "currentQty: Int", "newQty: Int", "adjustment: Int", "reason: AdjustmentReason", "reference: String", "notes: String"],
              methods: ["apply()"],
            },
            {
              name: "PhysicalCount",
              attrs: ["scope: CountScope", "countLines: List<CountLine>", "date: DateTime", "status: CountStatus"],
              methods: ["generateWorksheet()", "adjustAll()"],
            },
            {
              name: "CountLine",
              attrs: ["item: InventoryItem", "systemQty: Int", "countQty: Int", "variance: Int"],
              methods: ["hasVariance()"],
            },
          ],
          relations: [
            { from: "PhysicalCount", to: "CountLine", type: "contains", label: "1..*" },
            { from: "CountLine", to: "StockAdjustment", type: "creates", label: "generates" },
          ],
        },
        activity: {
          title: "Physical Count & Adjustment",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to Inventory → Physical Count" },
            { id: "scope", type: "action", label: "Select scope: All Items / By Category / By Location" },
            { id: "gen", type: "action", label: "System generates Count Worksheet" },
            { id: "count", type: "action", label: "For each item: enter actual Count Qty" },
            { id: "var", type: "action", label: "System highlights variances" },
            { id: "review", type: "action", label: "Review all variances" },
            { id: "adj", type: "action", label: "Tap 'Adjust All' — creates adjustments with 'Physical Count' reason" },
            { id: "je", type: "action", label: "JE: DR/CR Inventory, CR/DR Adjustment Expense" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },{ from: "nav", to: "scope" },{ from: "scope", to: "gen" },{ from: "gen", to: "count" },{ from: "count", to: "var" },{ from: "var", to: "review" },{ from: "review", to: "adj" },{ from: "adj", to: "je" },{ from: "je", to: "end" },
          ],
        },
      },
      {
        id: "agency",
        name: "15. Warehouse Agencies",
        useCase: {
          actors: ["Admin", "System"],
          useCases: [
            "Select agencies during Company Setup",
            "Import agency inventory items",
            "View items with Agency badge",
            "Sync agency inventory",
            "Track deliveries by source agency",
          ],
          relationships: [
            { from: "Admin", to: "Select agencies during Company Setup" },
            { from: "System", to: "Import agency inventory items" },
          ],
          notes: "Pre-seeded agencies: Dalda Cooking Oil, AquaPure Water, SparkClean Detergents. Each with 5 products. Unique to FinMatrix for supply chain ops.",
        },
        classDiagram: {
          classes: [
            {
              name: "WarehouseAgency",
              attrs: ["name: String", "type: AgencyType", "products: List<InventoryItem>", "isConnected: Boolean"],
              methods: ["syncInventory()", "importItems()", "getDeliveries()"],
            },
            {
              name: "AgencyType",
              attrs: ["MANUFACTURING", "SUPPLY_CHAIN", "DISTRIBUTION"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "WarehouseAgency", to: "InventoryItem", type: "contains", label: "0..*" },
            { from: "WarehouseAgency", to: "Delivery", type: "uses", label: "source for" },
          ],
        },
        activity: {
          title: "Agency Setup & Sync",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "setup", type: "action", label: "During Company Setup, select agencies" },
            { id: "import", type: "action", label: "Agency inventory items imported" },
            { id: "badge", type: "action", label: "Items show source Agency badge" },
            { id: "sync", type: "action", label: "Sync agency inventory as needed" },
            { id: "deliver", type: "action", label: "Create deliveries tracking agency source" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "setup" },{ from: "setup", to: "import" },{ from: "import", to: "badge" },{ from: "badge", to: "sync" },{ from: "sync", to: "deliver" },{ from: "deliver", to: "end" },
          ],
        },
      },
    ],
  },
  {
    part: "Part 5: Delivery Management",
    items: [
      {
        id: "delassign",
        name: "16. Delivery Assignment",
        useCase: {
          actors: ["Admin", "System"],
          useCases: [
            "Create delivery with customer & items",
            "Set delivery priority",
            "View unassigned deliveries",
            "Assign to delivery personnel",
            "Auto-assign by zone/load/priority",
            "Send notification to personnel",
          ],
          relationships: [
            { from: "Admin", to: "Create delivery with customer & items" },
            { from: "Admin", to: "Assign to delivery personnel" },
            { from: "System", to: "Auto-assign by zone/load/priority" },
          ],
          notes: "Lifecycle: Unassigned → Pending → Picked Up → In Transit → Arrived → Delivered → (Failed/Returned). Priority: Normal, High, Urgent.",
        },
        classDiagram: {
          classes: [
            {
              name: "Delivery",
              attrs: ["customer: Customer", "items: List<DeliveryItem>", "priority: Priority", "status: DeliveryStatus", "assignedTo: DeliveryPersonnel", "createdAt: DateTime"],
              methods: ["assign(personnel)", "autoAssign()", "updateStatus()", "getProof()"],
            },
            {
              name: "DeliveryItem",
              attrs: ["inventoryItem: InventoryItem", "quantity: Int", "sourceAgency: WarehouseAgency"],
              methods: [],
            },
            {
              name: "DeliveryPersonnel",
              attrs: ["name: String", "zone: String", "currentLoad: Int", "performance: PerformanceMetrics"],
              methods: ["getAssignedDeliveries()", "isAvailable()"],
            },
            {
              name: "DeliveryStatus",
              attrs: ["UNASSIGNED", "PENDING", "PICKED_UP", "IN_TRANSIT", "ARRIVED", "DELIVERED", "FAILED", "RETURNED"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "Delivery", to: "DeliveryItem", type: "contains", label: "1..*" },
            { from: "Delivery", to: "DeliveryPersonnel", type: "uses", label: "assigned to" },
            { from: "Delivery", to: "Customer", type: "uses", label: "deliver to" },
          ],
        },
        activity: {
          title: "Create & Assign Delivery",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to More → Delivery Management → + Create" },
            { id: "cust", type: "action", label: "Select Customer" },
            { id: "items", type: "action", label: "Add items with quantities" },
            { id: "priority", type: "action", label: "Set Priority (Normal/High/Urgent)" },
            { id: "save", type: "action", label: "Save — status: Unassigned" },
            { id: "method", type: "decision", label: "Manual or Auto-assign?" },
            { id: "manual", type: "action", label: "Select personnel from horizontal cards" },
            { id: "auto", type: "action", label: "System auto-assigns by zone/load/priority" },
            { id: "assign", type: "action", label: "Tap 'Assign Selected'" },
            { id: "notify", type: "action", label: "Personnel receives notification" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },{ from: "nav", to: "cust" },{ from: "cust", to: "items" },{ from: "items", to: "priority" },{ from: "priority", to: "save" },{ from: "save", to: "method" },{ from: "method", to: "manual", label: "Manual" },{ from: "method", to: "auto", label: "Auto" },{ from: "manual", to: "assign" },{ from: "auto", to: "assign" },{ from: "assign", to: "notify" },{ from: "notify", to: "end" },
          ],
        },
      },
      {
        id: "delexec",
        name: "17. Delivery Execution",
        useCase: {
          actors: ["Delivery Personnel", "Customer"],
          useCases: [
            "View today's delivery summary",
            "Pick up items from warehouse",
            "Start delivery (in transit)",
            "Mark arrived at location",
            "Capture customer signature",
            "Customer confirms receipt",
            "Report issues (failed/partial)",
            "Submit inventory update request",
          ],
          relationships: [
            { from: "Delivery Personnel", to: "Pick up items from warehouse" },
            { from: "Delivery Personnel", to: "Capture customer signature" },
            { from: "Customer", to: "Customer confirms receipt" },
          ],
          notes: "Personnel dashboard shows: Assigned, Completed, In Transit, Remaining counts. Status transitions: Pending → Picked Up → In Transit → Arrived → Delivered.",
        },
        classDiagram: {
          classes: [
            {
              name: "DeliveryExecution",
              attrs: ["delivery: Delivery", "pickupTime: DateTime", "startTime: DateTime", "arrivalTime: DateTime", "completionTime: DateTime", "signature: Image", "isVerified: Boolean"],
              methods: ["pickUp()", "startDelivery()", "markArrived()", "captureSignature()", "complete()", "reportIssue()", "submitInventoryUpdate()"],
            },
            {
              name: "DeliveryIssue",
              attrs: ["type: IssueType", "description: String", "affectedItems: List<DeliveryItem>"],
              methods: [],
            },
          ],
          relations: [
            { from: "DeliveryExecution", to: "Delivery", type: "uses", label: "executes" },
            { from: "DeliveryExecution", to: "DeliveryIssue", type: "contains", label: "0..*" },
            { from: "DeliveryExecution", to: "InventoryUpdateRequest", type: "creates", label: "submits" },
          ],
        },
        activity: {
          title: "Execute Delivery (Personnel Flow)",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "list", type: "action", label: "View assigned deliveries list" },
            { id: "tap", type: "action", label: "Tap pending delivery — review items & notes" },
            { id: "pickup", type: "action", label: "Tap 'Pick Up Items' → status: picked_up" },
            { id: "start_d", type: "action", label: "Tap 'Start Delivery' → status: in_transit" },
            { id: "travel", type: "action", label: "Travel to customer location" },
            { id: "arrive", type: "action", label: "Tap 'Arrived at Location' → status: arrived" },
            { id: "issue", type: "decision", label: "Any issues?" },
            { id: "report", type: "action", label: "Report issue (customer unavailable / wrong items)" },
            { id: "sig", type: "action", label: "Tap 'Capture Signature' — customer signs" },
            { id: "confirm", type: "action", label: "Show Confirmation — customer taps 'I Confirm Receipt'" },
            { id: "complete", type: "action", label: "Delivery marked completed" },
            { id: "inv", type: "action", label: "Inventory update request submitted automatically" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "list" },{ from: "list", to: "tap" },{ from: "tap", to: "pickup" },{ from: "pickup", to: "start_d" },{ from: "start_d", to: "travel" },{ from: "travel", to: "arrive" },{ from: "arrive", to: "issue" },{ from: "issue", to: "report", label: "Yes" },{ from: "report", to: "end" },{ from: "issue", to: "sig", label: "No" },{ from: "sig", to: "confirm" },{ from: "confirm", to: "complete" },{ from: "complete", to: "inv" },{ from: "inv", to: "end" },
          ],
        },
      },
      {
        id: "shadow",
        name: "18. Shadow Inventory & Approvals",
        useCase: {
          actors: ["Delivery Personnel", "Admin", "System"],
          useCases: [
            "Auto-create inventory update request after delivery",
            "View pending approval requests",
            "Review before/after quantities",
            "View delivery proof (signature)",
            "Approve request → real inventory updated",
            "Reject request → personnel notified",
            "Audit trail created on approval",
          ],
          relationships: [
            { from: "System", to: "Auto-create inventory update request after delivery" },
            { from: "Admin", to: "Approve request → real inventory updated" },
            { from: "Admin", to: "Reject request → personnel notified" },
          ],
          notes: "Shadow Inventory prevents field staff from directly modifying real inventory. Creates a review layer with signature verification before changes are applied.",
        },
        classDiagram: {
          classes: [
            {
              name: "InventoryUpdateRequest",
              attrs: ["delivery: Delivery", "personnel: DeliveryPersonnel", "itemsDelivered: List<ItemQty>", "itemsReturned: List<ItemQty>", "status: ApprovalStatus", "signature: Image", "isVerified: Boolean"],
              methods: ["approve(admin)", "reject(admin, reason)"],
            },
            {
              name: "AuditEntry",
              attrs: ["what: String", "whoApproved: Admin", "whoDelivered: Personnel", "when: DateTime", "proof: SignatureImage", "beforeQty: Map<Item,Int>", "afterQty: Map<Item,Int>"],
              methods: [],
            },
            {
              name: "ApprovalStatus",
              attrs: ["PENDING", "APPROVED", "REJECTED"],
              methods: [],
              isEnum: true,
            },
          ],
          relations: [
            { from: "InventoryUpdateRequest", to: "AuditEntry", type: "creates", label: "on approval" },
            { from: "InventoryUpdateRequest", to: "Delivery", type: "uses", label: "from" },
          ],
        },
        activity: {
          title: "Shadow Inventory Approval Flow",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "complete", type: "action", label: "Personnel completes delivery" },
            { id: "record", type: "action", label: "System records: Items Delivered & Returned" },
            { id: "request", type: "action", label: "Inventory Update Request created" },
            { id: "queue", type: "action", label: "Request appears in Admin Approval Queue" },
            { id: "review", type: "action", label: "Admin reviews: before/after, signature, verification" },
            { id: "decide", type: "decision", label: "Approve or Reject?" },
            { id: "approve", type: "action", label: "Approve — real inventory updated" },
            { id: "audit", type: "action", label: "Audit trail entry created" },
            { id: "reject", type: "action", label: "Reject — enter reason, personnel notified" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "complete" },{ from: "complete", to: "record" },{ from: "record", to: "request" },{ from: "request", to: "queue" },{ from: "queue", to: "review" },{ from: "review", to: "decide" },{ from: "decide", to: "approve", label: "Approve" },{ from: "decide", to: "reject", label: "Reject" },{ from: "approve", to: "audit" },{ from: "audit", to: "end" },{ from: "reject", to: "end" },
          ],
        },
      },
    ],
  },
  {
    part: "Part 6: Banking & Reconciliation",
    items: [
      {
        id: "bank",
        name: "19. Bank Accounts & Transactions",
        useCase: {
          actors: ["Admin", "Accountant"],
          useCases: [
            "View bank register",
            "Record deposit",
            "Record check/payment",
            "Transfer between accounts",
            "Record expense",
          ],
          relationships: [
            { from: "Admin", to: "Transfer between accounts" },
            { from: "Accountant", to: "Record deposit" },
          ],
          notes: "Account types: Business Checking, Savings, Credit Card, Petty Cash. Transfers create JE: DR To-account, CR From-account.",
        },
        classDiagram: {
          classes: [
            {
              name: "BankAccount",
              attrs: ["name: String", "type: BankAccountType", "balance: Decimal", "register: List<BankTransaction>"],
              methods: ["deposit()", "withdraw()", "transfer(toAccount)", "getRegister()"],
            },
            {
              name: "BankTransaction",
              attrs: ["date: Date", "type: TransactionType", "payee: String", "amount: Decimal", "account: Account", "runningBalance: Decimal", "isReconciled: Boolean"],
              methods: [],
            },
          ],
          relations: [
            { from: "BankAccount", to: "BankTransaction", type: "contains", label: "0..*" },
          ],
        },
        activity: {
          title: "Bank Transfer Between Accounts",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to More → Banking" },
            { id: "from", type: "action", label: "Select 'From' account" },
            { id: "to", type: "action", label: "Select 'To' account" },
            { id: "amt", type: "action", label: "Enter amount and date" },
            { id: "save", type: "action", label: "Save — two register entries created" },
            { id: "je", type: "action", label: "JE: DR To-Account, CR From-Account" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },{ from: "nav", to: "from" },{ from: "from", to: "to" },{ from: "to", to: "amt" },{ from: "amt", to: "save" },{ from: "save", to: "je" },{ from: "je", to: "end" },
          ],
        },
      },
      {
        id: "recon",
        name: "20. Bank Reconciliation",
        useCase: {
          actors: ["Accountant", "Admin"],
          useCases: [
            "Enter statement ending/beginning balance",
            "Check off cleared checks & payments",
            "Check off cleared deposits & credits",
            "Monitor difference amount",
            "Add missing bank fees/interest",
            "Reconcile when difference = 0",
          ],
          relationships: [
            { from: "Accountant", to: "Check off cleared checks & payments" },
            { from: "Accountant", to: "Reconcile when difference = 0" },
          ],
          notes: "Matches book balance with bank statement. Differences: outstanding checks, deposits in transit, bank fees, interest, errors. Reconcile monthly!",
        },
        classDiagram: {
          classes: [
            {
              name: "Reconciliation",
              attrs: ["bankAccount: BankAccount", "statementDate: Date", "statementEndBalance: Decimal", "statementBeginBalance: Decimal", "clearedItems: List<BankTransaction>", "difference: Decimal", "isReconciled: Boolean"],
              methods: ["clearItem(transaction)", "calculateDifference()", "reconcile()", "findMissing()"],
            },
          ],
          relations: [
            { from: "Reconciliation", to: "BankAccount", type: "uses", label: "for" },
            { from: "Reconciliation", to: "BankTransaction", type: "uses", label: "clears" },
          ],
        },
        activity: {
          title: "Monthly Bank Reconciliation",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "stmt", type: "action", label: "Get bank statement (paper or online)" },
            { id: "nav", type: "action", label: "Navigate to Banking → Reconcile" },
            { id: "select", type: "action", label: "Select account & Statement Date" },
            { id: "balances", type: "action", label: "Enter Statement Beginning & Ending Balance" },
            { id: "checks", type: "action", label: "Check off Checks & Payments appearing on statement" },
            { id: "deps", type: "action", label: "Check off Deposits & Credits appearing on statement" },
            { id: "diff", type: "decision", label: "Difference = $0?" },
            { id: "find", type: "action", label: "Find missing transactions, add bank fees/interest" },
            { id: "recon", type: "action", label: "Click 'Reconcile' — items marked, record saved" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "stmt" },{ from: "stmt", to: "nav" },{ from: "nav", to: "select" },{ from: "select", to: "balances" },{ from: "balances", to: "checks" },{ from: "checks", to: "deps" },{ from: "deps", to: "diff" },{ from: "diff", to: "find", label: "No" },{ from: "find", to: "checks" },{ from: "diff", to: "recon", label: "Yes" },{ from: "recon", to: "end" },
          ],
        },
      },
    ],
  },
  {
    part: "Part 7: Payroll & HR",
    items: [
      {
        id: "emp",
        name: "21. Employee Management",
        useCase: {
          actors: ["Admin", "HR"],
          useCases: [
            "View employee list by department",
            "Create employee record",
            "Set pay type (Salaried/Hourly)",
            "Configure deductions (tax, benefits)",
            "Enter banking for direct deposit",
          ],
          relationships: [
            { from: "Admin", to: "Create employee record" },
            { from: "HR", to: "Configure deductions (tax, benefits)" },
          ],
          notes: "Salaried: Annual ÷ pay periods. Hourly: Rate × hours. Deductions: Federal Tax, Provincial Tax, EOBI, Health Insurance, 401k.",
        },
        classDiagram: {
          classes: [
            {
              name: "Employee",
              attrs: ["name: String", "address: String", "phone: String", "email: String", "taxId: String", "department: String", "position: String", "hireDate: Date", "status: EmploymentStatus", "payType: PayType", "salary: Decimal", "hourlyRate: Decimal", "payFrequency: PayFrequency", "deductions: List<Deduction>", "bankingInfo: BankingInfo"],
              methods: ["calculateGrossPay(hours)", "calculateDeductions()", "calculateNetPay()", "generatePayStub()"],
            },
            {
              name: "Deduction",
              attrs: ["type: DeductionType", "rate: Decimal", "amount: Decimal"],
              methods: [],
            },
          ],
          relations: [
            { from: "Employee", to: "Deduction", type: "contains", label: "0..*" },
            { from: "Employee", to: "PayStub", type: "creates", label: "generates" },
          ],
        },
        activity: {
          title: "Add New Employee",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to More → Employees → + Add" },
            { id: "personal", type: "action", label: "Enter personal info: Name, Address, Phone, Tax ID" },
            { id: "employment", type: "action", label: "Set Department, Position, Hire Date" },
            { id: "pay", type: "action", label: "Set Pay Type: Salaried or Hourly, enter rate" },
            { id: "freq", type: "action", label: "Select Pay Frequency (Weekly/Bi-weekly/Monthly)" },
            { id: "deductions", type: "action", label: "Configure Deductions: Tax rates, benefits" },
            { id: "banking", type: "action", label: "Enter banking info for direct deposit" },
            { id: "save", type: "action", label: "Save — employee ready for payroll" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },{ from: "nav", to: "personal" },{ from: "personal", to: "employment" },{ from: "employment", to: "pay" },{ from: "pay", to: "freq" },{ from: "freq", to: "deductions" },{ from: "deductions", to: "banking" },{ from: "banking", to: "save" },{ from: "save", to: "end" },
          ],
        },
      },
      {
        id: "payroll",
        name: "22. Payroll Processing",
        useCase: {
          actors: ["Admin", "HR", "System"],
          useCases: [
            "Select pay period",
            "Review payroll worksheet",
            "Verify hours for hourly employees",
            "Review gross, taxes, deductions, net totals",
            "Process payroll (create JEs)",
            "Generate pay stubs",
            "View pay stub (employee)",
          ],
          relationships: [
            { from: "HR", to: "Review payroll worksheet" },
            { from: "Admin", to: "Process payroll (create JEs)" },
            { from: "System", to: "Generate pay stubs" },
          ],
          notes: "JE: DR Salary Expense + Payroll Tax Expense, CR Payroll Liabilities (withheld taxes) + Cash (net pay). Complex because employer is middleman.",
        },
        classDiagram: {
          classes: [
            {
              name: "PayrollRun",
              attrs: ["payPeriod: DateRange", "frequency: PayFrequency", "employees: List<PayrollLine>", "totalGross: Decimal", "totalTaxes: Decimal", "totalDeductions: Decimal", "totalNet: Decimal"],
              methods: ["calculateAll()", "review()", "process()", "generateStubs()"],
            },
            {
              name: "PayrollLine",
              attrs: ["employee: Employee", "hoursWorked: Decimal", "grossPay: Decimal", "taxes: Decimal", "deductions: Decimal", "netPay: Decimal"],
              methods: ["calculate()"],
            },
            {
              name: "PayStub",
              attrs: ["employee: Employee", "payPeriod: DateRange", "earnings: Map<String,Decimal>", "deductions: Map<String,Decimal>", "netPay: Decimal", "ytdTotals: Map<String,Decimal>"],
              methods: ["print()", "view()"],
            },
          ],
          relations: [
            { from: "PayrollRun", to: "PayrollLine", type: "contains", label: "1..*" },
            { from: "PayrollRun", to: "PayStub", type: "creates", label: "generates" },
            { from: "PayrollRun", to: "JournalEntry", type: "creates", label: "auto-creates" },
          ],
        },
        activity: {
          title: "Run Payroll",
          steps: [
            { id: "start", type: "start", label: "Start" },
            { id: "nav", type: "action", label: "Navigate to More → Payroll → Run Payroll" },
            { id: "period", type: "action", label: "Step 1: Select Pay Period (Weekly/Bi-weekly/Monthly)" },
            { id: "review", type: "action", label: "Step 2: Review Payroll Worksheet per employee" },
            { id: "hours", type: "action", label: "Verify hours for hourly employees" },
            { id: "adjust", type: "decision", label: "Adjustments needed?" },
            { id: "edit", type: "action", label: "Edit hours or amounts" },
            { id: "totals", type: "action", label: "Step 3: Review Totals (gross, taxes, deductions, net)" },
            { id: "process", type: "action", label: "Step 4: Confirm & Process" },
            { id: "je", type: "action", label: "JE: DR Salary + Tax Exp, CR Payroll Liabilities + Cash" },
            { id: "stubs", type: "action", label: "Pay stubs generated for each employee" },
            { id: "end", type: "end", label: "End" },
          ],
          edges: [
            { from: "start", to: "nav" },{ from: "nav", to: "period" },{ from: "period", to: "review" },{ from: "review", to: "hours" },{ from: "hours", to: "adjust" },{ from: "adjust", to: "edit", label: "Yes" },{ from: "edit", to: "review" },{ from: "adjust", to: "totals", label: "No" },{ from: "totals", to: "process" },{ from: "process", to: "je" },{ from: "je", to: "stubs" },{ from: "stubs", to: "end" },
          ],
        },
      },
    ],
  },
  {
    part: "Part 8: Financial Reports",
    items: [
      {
        id: "pnl",
        name: "23. Profit & Loss",
        useCase: {
          actors: ["Admin", "Accountant", "Owner"],
          useCases: ["Generate P&L for date range", "Compare vs Last Period/Budget/Last Year", "Drill into line transactions", "Export to PDF/spreadsheet"],
          relationships: [{ from: "Owner", to: "Generate P&L for date range" }, { from: "Accountant", to: "Compare vs Last Period/Budget/Last Year" }],
          notes: "Revenue - COGS = Gross Profit. Gross Profit - OpEx = Operating Income. Operating Income ± Other = Net Income.",
        },
        classDiagram: {
          classes: [{ name: "ProfitLossReport", attrs: ["dateRange: DateRange", "revenue: Decimal", "cogs: Decimal", "grossProfit: Decimal", "operatingExpenses: Decimal", "operatingIncome: Decimal", "otherIncome: Decimal", "netIncome: Decimal"], methods: ["generate()", "compareWith(other)", "drillDown(line)", "export()"] }],
          relations: [],
        },
        activity: { title: "Generate P&L", steps: [{ id: "start", type: "start", label: "Start" },{ id: "nav", type: "action", label: "Reports → Profit & Loss" },{ id: "range", type: "action", label: "Select date range" },{ id: "compare", type: "action", label: "Toggle comparison (optional)" },{ id: "view", type: "action", label: "View report" },{ id: "drill", type: "decision", label: "Drill down?" },{ id: "detail", type: "action", label: "View line transactions" },{ id: "export", type: "action", label: "Export PDF/Spreadsheet" },{ id: "end", type: "end", label: "End" }], edges: [{ from: "start", to: "nav" },{ from: "nav", to: "range" },{ from: "range", to: "compare" },{ from: "compare", to: "view" },{ from: "view", to: "drill" },{ from: "drill", to: "detail", label: "Yes" },{ from: "drill", to: "export", label: "No" },{ from: "detail", to: "export" },{ from: "export", to: "end" }] },
      },
      {
        id: "bs",
        name: "24. Balance Sheet",
        useCase: {
          actors: ["Admin", "Accountant", "Owner"],
          useCases: ["Generate Balance Sheet as-of date", "Verify Assets = Liabilities + Equity", "Drill into accounts", "Review current vs fixed assets"],
          relationships: [{ from: "Owner", to: "Generate Balance Sheet as-of date" }],
          notes: "Point-in-time snapshot. Assets = Liabilities + Equity must ALWAYS balance.",
        },
        classDiagram: {
          classes: [{ name: "BalanceSheet", attrs: ["asOfDate: Date", "currentAssets: Decimal", "fixedAssets: Decimal", "totalAssets: Decimal", "currentLiabilities: Decimal", "longTermLiabilities: Decimal", "totalLiabilities: Decimal", "equity: Decimal"], methods: ["generate()", "isBalanced()", "drillDown(account)"] }],
          relations: [],
        },
        activity: { title: "Generate Balance Sheet", steps: [{ id: "start", type: "start", label: "Start" },{ id: "nav", type: "action", label: "Reports → Balance Sheet" },{ id: "date", type: "action", label: "Select 'As Of' date" },{ id: "view", type: "action", label: "View Assets, Liabilities, Equity sections" },{ id: "verify", type: "action", label: "Verify: Total Assets = Liabilities + Equity" },{ id: "end", type: "end", label: "End" }], edges: [{ from: "start", to: "nav" },{ from: "nav", to: "date" },{ from: "date", to: "view" },{ from: "view", to: "verify" },{ from: "verify", to: "end" }] },
      },
      {
        id: "cf",
        name: "25. Cash Flow Statement",
        useCase: {
          actors: ["Admin", "Accountant"],
          useCases: ["Generate cash flow for period", "View Operating/Investing/Financing activities", "Verify ending cash matches bank accounts"],
          relationships: [{ from: "Accountant", to: "Generate cash flow for period" }],
          notes: "Beginning Cash + Operating + Investing + Financing = Ending Cash. Shows real cash movement.",
        },
        classDiagram: {
          classes: [{ name: "CashFlowStatement", attrs: ["period: DateRange", "beginningCash: Decimal", "operatingActivities: Decimal", "investingActivities: Decimal", "financingActivities: Decimal", "endingCash: Decimal"], methods: ["generate()", "verifyCash()"] }],
          relations: [],
        },
        activity: { title: "Generate Cash Flow", steps: [{ id: "start", type: "start", label: "Start" },{ id: "nav", type: "action", label: "Reports → Cash Flow" },{ id: "period", type: "action", label: "Select period" },{ id: "view", type: "action", label: "View: Begin + Operating + Investing + Financing = End" },{ id: "verify", type: "action", label: "Verify ending cash matches bank accounts" },{ id: "end", type: "end", label: "End" }], edges: [{ from: "start", to: "nav" },{ from: "nav", to: "period" },{ from: "period", to: "view" },{ from: "view", to: "verify" },{ from: "verify", to: "end" }] },
      },
      {
        id: "tb",
        name: "26. Trial Balance",
        useCase: {
          actors: ["Accountant"],
          useCases: ["Generate trial balance for date range", "Verify Total Debits = Total Credits", "Find discrepancies"],
          relationships: [{ from: "Accountant", to: "Generate trial balance for date range" }],
          notes: "Verification tool. All accounts listed with debit/credit balances. If unequal, there's an error.",
        },
        classDiagram: {
          classes: [{ name: "TrialBalance", attrs: ["dateRange: DateRange", "accounts: List<TrialBalanceLine>", "totalDebits: Decimal", "totalCredits: Decimal", "isBalanced: Boolean"], methods: ["generate()", "findDiscrepancies()"] }],
          relations: [],
        },
        activity: { title: "Run Trial Balance", steps: [{ id: "start", type: "start", label: "Start" },{ id: "nav", type: "action", label: "Reports → Trial Balance" },{ id: "range", type: "action", label: "Select date range" },{ id: "view", type: "action", label: "View all accounts with debit/credit columns" },{ id: "check", type: "decision", label: "Debits = Credits?" },{ id: "ok", type: "action", label: "Books are in balance ✓" },{ id: "fix", type: "action", label: "Find and fix discrepancy" },{ id: "end", type: "end", label: "End" }], edges: [{ from: "start", to: "nav" },{ from: "nav", to: "range" },{ from: "range", to: "view" },{ from: "view", to: "check" },{ from: "check", to: "ok", label: "Yes" },{ from: "check", to: "fix", label: "No" },{ from: "ok", to: "end" },{ from: "fix", to: "end" }] },
      },
      {
        id: "aging",
        name: "27. Aging Reports",
        useCase: {
          actors: ["Admin", "Accountant"],
          useCases: ["Generate AR Aging", "Generate AP Aging", "Identify overdue accounts (60+ days)", "Follow up on AR / Prioritize AP payments"],
          relationships: [{ from: "Admin", to: "Follow up on AR / Prioritize AP payments" }],
          notes: "Buckets: Current, 1-30, 31-60, 61-90, 90+ days. AR = who owes you, AP = who you owe.",
        },
        classDiagram: {
          classes: [{ name: "AgingReport", attrs: ["type: AgingType (AR/AP)", "lines: List<AgingLine>"], methods: ["generate()", "getOverdue()"] }, { name: "AgingLine", attrs: ["entity: Customer|Vendor", "current: Decimal", "days1to30: Decimal", "days31to60: Decimal", "days61to90: Decimal", "over90: Decimal", "total: Decimal"], methods: [] }],
          relations: [{ from: "AgingReport", to: "AgingLine", type: "contains", label: "1..*" }],
        },
        activity: { title: "Review AR Aging", steps: [{ id: "start", type: "start", label: "Start" },{ id: "nav", type: "action", label: "Reports → AR Aging" },{ id: "view", type: "action", label: "View customer rows with aging buckets" },{ id: "identify", type: "action", label: "Identify accounts with high 60+ balances" },{ id: "action", type: "action", label: "Follow up on overdue invoices" },{ id: "end", type: "end", label: "End" }], edges: [{ from: "start", to: "nav" },{ from: "nav", to: "view" },{ from: "view", to: "identify" },{ from: "identify", to: "action" },{ from: "action", to: "end" }] },
      },
      {
        id: "budget",
        name: "28. Budgets",
        useCase: {
          actors: ["Admin", "Accountant", "Owner"],
          useCases: ["Create new budget for fiscal year", "Enter monthly budget per account", "Distribute evenly / Copy last year", "Run Budget vs Actual comparison", "Identify over/under budget items"],
          relationships: [{ from: "Owner", to: "Run Budget vs Actual comparison" }, { from: "Accountant", to: "Create new budget for fiscal year" }],
          notes: "Budget vs Actual shows: Budget Amount, Actual Amount, Variance ($), Variance (%), Visual bars (green=under, red=over).",
        },
        classDiagram: {
          classes: [{ name: "Budget", attrs: ["fiscalYear: Int", "lines: List<BudgetLine>"], methods: ["distributeEvenly()", "copyLastYear()", "compareActual()"] }, { name: "BudgetLine", attrs: ["account: Account", "monthlyAmounts: Map<Month,Decimal>", "annualTotal: Decimal"], methods: [] }, { name: "BudgetComparison", attrs: ["budgetAmount: Decimal", "actualAmount: Decimal", "varianceDollar: Decimal", "variancePercent: Decimal"], methods: [] }],
          relations: [{ from: "Budget", to: "BudgetLine", type: "contains", label: "1..*" }, { from: "Budget", to: "BudgetComparison", type: "creates", label: "generates" }],
        },
        activity: { title: "Create Budget & Compare", steps: [{ id: "start", type: "start", label: "Start" },{ id: "nav", type: "action", label: "Reports → Budgets → + New" },{ id: "year", type: "action", label: "Select Fiscal Year" },{ id: "method", type: "decision", label: "Entry method?" },{ id: "manual", type: "action", label: "Enter monthly amounts per account" },{ id: "even", type: "action", label: "Distribute annual total evenly across months" },{ id: "copy", type: "action", label: "Copy last year's actuals as starting point" },{ id: "save", type: "action", label: "Save Budget" },{ id: "compare", type: "action", label: "View Budget vs Actual with variances" },{ id: "end", type: "end", label: "End" }], edges: [{ from: "start", to: "nav" },{ from: "nav", to: "year" },{ from: "year", to: "method" },{ from: "method", to: "manual", label: "Manual" },{ from: "method", to: "even", label: "Distribute" },{ from: "method", to: "copy", label: "Copy" },{ from: "manual", to: "save" },{ from: "even", to: "save" },{ from: "copy", to: "save" },{ from: "save", to: "compare" },{ from: "compare", to: "end" }] },
      },
    ],
  },
];

// ─── Color palette ───
const C = {
  bg: "#0a0e17",
  card: "#111827",
  cardBorder: "#1e293b",
  accent: "#22d3ee",
  accent2: "#a78bfa",
  accent3: "#34d399",
  accentDim: "rgba(34,211,238,0.1)",
  accent2Dim: "rgba(167,139,250,0.1)",
  accent3Dim: "rgba(52,211,153,0.1)",
  text: "#e2e8f0",
  textDim: "#94a3b8",
  textMuted: "#64748b",
  sidebar: "#0f1629",
  sidebarHover: "#1a2340",
  selected: "rgba(34,211,238,0.15)",
  white: "#ffffff",
};

const tabColors = { usecase: C.accent, class: C.accent2, activity: C.accent3 };
const tabBgs = { usecase: C.accentDim, class: C.accent2Dim, activity: C.accent3Dim };

// ─── Use Case Diagram ───
function UseCaseDiagram({ data }) {
  if (!data) return null;
  const actorColors = [C.accent, C.accent2, C.accent3, "#f472b6"];
  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 20, padding: 16, background: "rgba(34,211,238,0.06)", borderRadius: 10, borderLeft: `3px solid ${C.accent}` }}>
        <div style={{ fontSize: 12, color: C.accent, fontWeight: 700, marginBottom: 6, letterSpacing: 1 }}>KEY INSIGHT</div>
        <div style={{ color: C.textDim, fontSize: 13.5, lineHeight: 1.6 }}>{data.notes}</div>
      </div>
      <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
        <div style={{ minWidth: 160 }}>
          <div style={{ fontSize: 11, color: C.textMuted, fontWeight: 700, marginBottom: 12, letterSpacing: 1.5 }}>ACTORS</div>
          {data.actors.map((a, i) => (
            <div key={a} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${actorColors[i % actorColors.length]}22`, border: `2px solid ${actorColors[i % actorColors.length]}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={actorColors[i % actorColors.length]} strokeWidth="2"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></svg>
              </div>
              <span style={{ color: C.text, fontSize: 14, fontWeight: 600 }}>{a}</span>
            </div>
          ))}
        </div>
        <div style={{ flex: 1, minWidth: 280 }}>
          <div style={{ fontSize: 11, color: C.textMuted, fontWeight: 700, marginBottom: 12, letterSpacing: 1.5 }}>USE CASES</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {data.useCases.map((uc, i) => {
              const connActors = data.relationships.filter(r => r.to === uc).map(r => r.from);
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ display: "flex", gap: 2, minWidth: 44 }}>
                    {connActors.map((a, j) => {
                      const aIdx = data.actors.indexOf(a);
                      return <div key={j} style={{ width: 8, height: 8, borderRadius: "50%", background: actorColors[aIdx % actorColors.length] }} title={a} />;
                    })}
                  </div>
                  <div style={{ padding: "8px 14px", background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 20, color: C.text, fontSize: 13, flex: 1 }}>
                    {uc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Class Diagram ───
function ClassDiagram({ data }) {
  if (!data) return null;
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        {data.classes.map((cls) => (
          <div key={cls.name} style={{ background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 10, overflow: "hidden", minWidth: 240, flex: "1 1 280px", maxWidth: 400 }}>
            <div style={{ padding: "10px 14px", background: cls.isEnum ? C.accent2Dim : C.accentDim, borderBottom: `1px solid ${C.cardBorder}`, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 9, color: cls.isEnum ? C.accent2 : C.accent, fontWeight: 700, padding: "2px 6px", background: cls.isEnum ? `${C.accent2}22` : `${C.accent}22`, borderRadius: 4 }}>
                {cls.isEnum ? "«enum»" : "«class»"}
              </span>
              <span style={{ color: C.white, fontWeight: 700, fontSize: 14 }}>{cls.name}</span>
            </div>
            <div style={{ padding: "10px 14px", borderBottom: cls.methods?.length ? `1px solid ${C.cardBorder}` : "none" }}>
              {cls.attrs.map((a, i) => (
                <div key={i} style={{ color: C.textDim, fontSize: 12.5, padding: "3px 0", fontFamily: "'Fira Code', 'Cascadia Code', monospace" }}>
                  {cls.isEnum ? `● ${a}` : `${a.split(":")[0]}: `}
                  {!cls.isEnum && <span style={{ color: C.accent }}>{a.split(":").slice(1).join(":").trim()}</span>}
                </div>
              ))}
            </div>
            {cls.methods?.length > 0 && (
              <div style={{ padding: "10px 14px" }}>
                {cls.methods.map((m, i) => (
                  <div key={i} style={{ color: C.accent3, fontSize: 12.5, padding: "3px 0", fontFamily: "'Fira Code', 'Cascadia Code', monospace" }}>
                    ▸ {m}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      {data.relations?.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 11, color: C.textMuted, fontWeight: 700, marginBottom: 10, letterSpacing: 1.5 }}>RELATIONSHIPS</div>
          {data.relations.map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ color: C.accent, fontSize: 13, fontWeight: 600 }}>{r.from}</span>
              <span style={{ color: C.textMuted, fontSize: 11, padding: "2px 8px", background: `${C.accent2}15`, borderRadius: 10 }}>
                {r.type === "contains" ? "◆──" : r.type === "creates" ? "- - ▸" : "──▸"} {r.label}
              </span>
              <span style={{ color: C.accent2, fontSize: 13, fontWeight: 600 }}>{r.to}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Activity Diagram ───
function ActivityDiagram({ data }) {
  if (!data) return null;
  const stepColor = (type) => {
    if (type === "start") return "#22d3ee";
    if (type === "end") return "#f472b6";
    if (type === "decision") return "#facc15";
    return "#a78bfa";
  };
  const stepShape = (type) => {
    if (type === "start" || type === "end") return "50%";
    if (type === "decision") return 6;
    return 10;
  };
  const stepIcon = (type) => {
    if (type === "start") return "▶";
    if (type === "end") return "■";
    if (type === "decision") return "◆";
    return "●";
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ fontSize: 15, color: C.white, fontWeight: 700, marginBottom: 20 }}>{data.title}</div>
      <div style={{ position: "relative" }}>
        {data.steps.map((step, i) => {
          const c = stepColor(step.type);
          const outEdges = data.edges.filter(e => e.from === step.id);
          return (
            <div key={step.id} style={{ display: "flex", alignItems: "flex-start", marginBottom: 4 }}>
              <div style={{ width: 40, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{
                  width: step.type === "start" || step.type === "end" ? 28 : step.type === "decision" ? 28 : 28,
                  height: 28,
                  borderRadius: stepShape(step.type),
                  background: `${c}22`,
                  border: `2px solid ${c}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, color: c,
                  transform: step.type === "decision" ? "rotate(45deg)" : "none",
                }}>
                  <span style={{ transform: step.type === "decision" ? "rotate(-45deg)" : "none", fontSize: 10 }}>{stepIcon(step.type)}</span>
                </div>
                {i < data.steps.length - 1 && (
                  <div style={{ width: 2, height: 20, background: `${c}44` }} />
                )}
              </div>
              <div style={{ flex: 1, paddingLeft: 10, paddingTop: 3 }}>
                <div style={{ color: C.text, fontSize: 13, lineHeight: 1.5, fontWeight: step.type === "decision" ? 600 : 400 }}>
                  {step.label}
                </div>
                {outEdges.length > 0 && outEdges.some(e => e.label) && (
                  <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                    {outEdges.filter(e => e.label).map((e, j) => (
                      <span key={j} style={{ fontSize: 10, color: C.accent3, padding: "1px 8px", background: C.accent3Dim, borderRadius: 8 }}>
                        → {e.label}: {data.steps.find(s => s.id === e.to)?.label?.substring(0, 40)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main App ───
export default function FinMatrixDiagrams() {
  const [selectedPart, setSelectedPart] = useState(0);
  const [selectedFeature, setSelectedFeature] = useState(0);
  const [tab, setTab] = useState("usecase");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const currentFeature = features[selectedPart]?.items[selectedFeature];

  return (
    <div style={{ display: "flex", height: "100vh", background: C.bg, fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif", color: C.text, overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? 300 : 0,
        minWidth: sidebarOpen ? 300 : 0,
        background: C.sidebar,
        borderRight: `1px solid ${C.cardBorder}`,
        overflowY: "auto",
        overflowX: "hidden",
        transition: "all 0.3s ease",
      }}>
        <div style={{ padding: "20px 16px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: C.accent, letterSpacing: -0.5 }}>FinMatrix</div>
          <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>UML Diagram Reference · 28 Features</div>
        </div>
        {features.map((part, pi) => (
          <div key={pi}>
            <div style={{ padding: "12px 16px 6px", fontSize: 10, color: C.textMuted, fontWeight: 700, letterSpacing: 1.2 }}>
              {part.part.toUpperCase()}
            </div>
            {part.items.map((item, fi) => (
              <div
                key={item.id}
                onClick={() => { setSelectedPart(pi); setSelectedFeature(fi); }}
                style={{
                  padding: "9px 16px 9px 24px",
                  cursor: "pointer",
                  background: selectedPart === pi && selectedFeature === fi ? C.selected : "transparent",
                  borderLeft: selectedPart === pi && selectedFeature === fi ? `3px solid ${C.accent}` : "3px solid transparent",
                  color: selectedPart === pi && selectedFeature === fi ? C.white : C.textDim,
                  fontSize: 13,
                  transition: "all 0.15s ease",
                }}
              >
                {item.name}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ padding: "14px 24px", borderBottom: `1px solid ${C.cardBorder}`, display: "flex", alignItems: "center", gap: 16, background: C.card }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: "none", border: `1px solid ${C.cardBorder}`, borderRadius: 6, color: C.textDim, cursor: "pointer", padding: "6px 10px", fontSize: 14 }}>
            {sidebarOpen ? "◀" : "▶"}
          </button>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: C.white }}>{currentFeature?.name}</div>
            <div style={{ fontSize: 11, color: C.textMuted }}>{features[selectedPart]?.part}</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, padding: "12px 24px", borderBottom: `1px solid ${C.cardBorder}` }}>
          {[
            { key: "usecase", label: "Use Case Diagram" },
            { key: "class", label: "Class Diagram" },
            { key: "activity", label: "Activity Diagram" },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: "8px 18px",
                borderRadius: 8,
                border: tab === t.key ? `1px solid ${tabColors[t.key]}` : `1px solid ${C.cardBorder}`,
                background: tab === t.key ? tabBgs[t.key] : "transparent",
                color: tab === t.key ? tabColors[t.key] : C.textDim,
                fontWeight: tab === t.key ? 700 : 500,
                fontSize: 13,
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: 0 }}>
          {tab === "usecase" && <UseCaseDiagram data={currentFeature?.useCase} />}
          {tab === "class" && <ClassDiagram data={currentFeature?.classDiagram} />}
          {tab === "activity" && <ActivityDiagram data={currentFeature?.activity} />}
        </div>
      </div>
    </div>
  );
}
