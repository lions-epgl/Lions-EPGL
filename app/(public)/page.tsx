import {
  getActiveBanners,
  getActiveBrands,
  getActiveClients,
  getActiveTeamMembers,
  getCompanyProfile,
  getFeaturedProducts,
} from "@/backend/services/publicDataService";
import { HeroBannerSlider } from "@/frontend/sections/HeroBannerSlider";
import { AboutHomeSection } from "@/frontend/sections/AboutHomeSection";
import { FeaturedProductsSection } from "@/frontend/sections/FeaturedProductsSection";
import { BrandsSlider } from "@/frontend/sections/BrandsSlider";
import { HappyClientsSection } from "@/frontend/sections/HappyClientsSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [banners, profile, team, featuredProducts, brands, clientsRes] =
    await Promise.all([
      getActiveBanners(),
      getCompanyProfile(),
      getActiveTeamMembers(),
      getFeaturedProducts(20),
      getActiveBrands(),
      getActiveClients({ page: 1, limit: 8 }),
    ]);

  return (
    <>
      <HeroBannerSlider banners={banners} />
      <AboutHomeSection profile={profile} team={team} />
      <FeaturedProductsSection products={featuredProducts} />
      <BrandsSlider brands={brands} />
      <HappyClientsSection clients={clientsRes.items} />
    </>
  );
}
