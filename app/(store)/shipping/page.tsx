export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-8 sm:py-16">
      <h1 className="font-display text-5xl text-white sm:text-7xl">
        SHIPPING &amp; RETURNS
      </h1>
      <div className="mt-10 space-y-6 text-sm leading-relaxed text-[#8A8A93]">
        <div className="border border-white/10 bg-[#121216] p-6">
          <h2 className="font-display text-2xl text-white">DISPATCH &amp; DELIVERY</h2>
          <p className="mt-2">
            Orders are confirmed personally on WhatsApp before dispatch. Shipping charges are confirmed based on your pincode, and your courier tracking details are shared directly in the same WhatsApp chat.
          </p>
        </div>
        <div className="border border-white/10 bg-[#121216] p-6">
          <h2 className="font-display text-2xl text-white">EXCHANGES &amp; RETURNS</h2>
          <p className="mt-2">
            Unworn items with original tags and packaging qualify for size exchange or store credit within 7 days of delivery. Message us on WhatsApp or Instagram @hincforareason with your order ID (e.g. HINC-1042) to arrange an exchange.
          </p>
        </div>
      </div>
    </div>
  );
}
