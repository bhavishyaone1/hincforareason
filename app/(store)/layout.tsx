import { LenisProvider } from "@/components/motion/LenisProvider";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";
import { CartDrawer } from "@/components/ui/CartDrawer";
import { SearchModal } from "@/components/ui/SearchModal";
import { WhatsAppFloat } from "@/components/ui/WhatsAppFloat";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LenisProvider>
      <div className="flex min-h-screen flex-col bg-[#0A0A0B] text-[#F6F4F8]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
        <SearchModal />
        <WhatsAppFloat />
      </div>
    </LenisProvider>
  );
}
