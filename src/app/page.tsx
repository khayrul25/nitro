import { ScrollStage } from "@/components/can/ScrollStage";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { About } from "@/components/sections/About";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { Products } from "@/components/sections/Products";
import { ProductJsonLd } from "@/components/seo/ProductJsonLd";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <ScrollStage
        after={
          <>
            <Marquee />
            <Gallery />
          </>
        }
        footer={<Footer />}
      >
        <Hero />
        <About />
        <Products />
      </ScrollStage>
      <ProductJsonLd />
    </>
  );
}
