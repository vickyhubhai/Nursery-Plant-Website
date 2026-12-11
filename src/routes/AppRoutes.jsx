import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import FaqsPage from "@/pages/FaqsPage";
import GalleryPage from "@/pages/GalleryPage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import ProductDetailsPage from "@/pages/ProductDetailsPage";
import ProductsPage from "@/pages/ProductsPage";
import ServicesPage from "@/pages/ServicesPage";
import WhyChooseUsPage from "@/pages/WhyChooseUsPage";

const CategoriesPage = lazy(() => import("@/pages/CategoriesPage"));
const CollectionsPage = lazy(() => import("@/pages/CollectionsPage"));
const FeaturedPlantsPage = lazy(() => import("@/pages/FeaturedPlantsPage"));
const PlantCarePage = lazy(() => import("@/pages/PlantCarePage"));
const JournalPage = lazy(() => import("@/pages/JournalPage"));
const JournalArticlePage = lazy(() => import("@/pages/JournalArticlePage"));
const TestimonialsPage = lazy(() => import("@/pages/TestimonialsPage"));
const PrivacyPolicyPage = lazy(() => import("@/pages/PrivacyPolicyPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const DbStatusPage = lazy(() => import("@/pages/DbStatusPage"));
const AdminLoginPage = lazy(() => import("@/pages/AdminLoginPage"));
const AdminDashboardPage = lazy(() => import("@/pages/AdminDashboardPage"));

function RouteFallback() {
  return (
    <div className="flex min-h-[60svh] items-center justify-center bg-ivory pt-24">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-botanical/30 border-t-botanical motion-reduce:animate-none" />
        <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-forest/45">
          Loading Verdant…
        </p>
      </div>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailsPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:slug" element={<CategoriesPage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/featured-plants" element={<FeaturedPlantsPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/why-choose-us" element={<WhyChooseUsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/plant-care" element={<PlantCarePage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/journal/:slug" element={<JournalArticlePage />} />
        <Route path="/blog" element={<JournalPage />} />
        <Route path="/blog/:slug" element={<JournalArticlePage />} />
        <Route path="/testimonials" element={<TestimonialsPage />} />
        <Route path="/faqs" element={<FaqsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/db" element={<DbStatusPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
