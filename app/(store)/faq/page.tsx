const FAQS = [
  {
    q: "How do I place an order?",
    a: "Add items to your bag and tap Place Order (or tap Buy Now on a product page). Fill in your name, 10-digit phone number, address, and pincode—we save your order and open WhatsApp with your details pre-filled so we can confirm right away.",
  },
  {
    q: "How do I pay for my order?",
    a: "No online payment is collected on the website. Once we confirm stock and shipping on WhatsApp, you can pay manually via UPI, bank transfer, or Cash on Delivery (where available).",
  },
  {
    q: "How do HINC hoodies and tees fit?",
    a: "Everything is cut boxy with a dropped shoulder. Order your usual size for the intended streetwear drape, or size down one for a closer fit.",
  },
  {
    q: "Will sold-out drops restock?",
    a: "Drop pieces are numbered small batches and generally do not restock. Join the size waitlist on any sold-out product page in case returns reopen stock.",
  },
  {
    q: "How long does shipping take?",
    a: "Orders dispatch within 24–48 business hours after confirmation and typically arrive in 3–6 days across India. Tracking details are shared directly on WhatsApp.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-8 sm:py-16">
      <h1 className="font-display text-5xl text-white sm:text-7xl">FAQ</h1>
      <div className="mt-10 divide-y divide-white/10 border border-white/10 bg-[#121216]">
        {FAQS.map((item, idx) => (
          <div key={idx} className="p-6">
            <h2 className="text-base font-bold text-white">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#8A8A93]">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
