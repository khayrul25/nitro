import { ScrollStage } from "@/components/can/ScrollStage";
import { Navbar } from "@/components/layout/Navbar";
import { About } from "@/components/sections/About";
import { Hero } from "@/components/sections/Hero";
import { Products } from "@/components/sections/Products";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <ScrollStage>
        <Hero />
        <About />
        <Products />
      </ScrollStage>
    </>
  );
}
