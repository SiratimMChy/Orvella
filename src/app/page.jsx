import CategoryCards from "@/components/home/CategoryCards";
import Hero from "@/components/home/Hero";
import BestSellers from "@/components/home/BestSellers";
import NewArrivals from "@/components/home/NewArrivals";
import { getNewArrivals } from "@/actions/server/Product";
import AboutPage from "./about/page";
import ContactPage from "./contact/page";

export const metadata = {
  title: "Orvella",
};

export default async function Home() {
  const newArrivals = await getNewArrivals(4);

  return (
    <div className="pb-8 lg:pb-12">
      <Hero />
      <CategoryCards />
      <BestSellers />
      <NewArrivals products={newArrivals} />
      <AboutPage />
      <ContactPage />
    </div>
  );
}
