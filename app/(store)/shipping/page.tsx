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
            Free express shipping on orders above ₹2,999. Standard shipping is ₹149 flat across India. Tracking links are dispatched by email and WhatsApp as soon as your parcel is scanned by our courier partner.
          </p>
        </div>
        <div className="border border-white/10 bg-[#121216] p-6">
          <h2 className="font-display text-2xl text-white">EXCHANGES &amp; RETURNS</h2>
          <p className="mt-2">
            Unworn items with original tags and packaging qualify for size exchange or store credit within 7 days of delivery. Contact hello@hinc.in with your order number to initiate a pickup.
          </p>
        </div>
      </div>
    </div>
  );
}
