import { Route, Routes } from "react-router-dom";
import AboutPage from "@/pages/AboutPage";
import AdminDashboardPage from "@/pages/AdminDashboardPage";
import AdminLoginPage from "@/pages/AdminLoginPage";
import ContactPage from "@/pages/ContactPage";
import DbStatusPage from "@/pages/DbStatusPage";
import FaqsPage from "@/pages/FaqsPage";
import GalleryPage from "@/pages/GalleryPage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import ProductDetailsPage from "@/pages/ProductDetailsPage";
import ProductsPage from "@/pages/ProductsPage";
import ServicesPage from "@/pages/ServicesPage";
import WhyChooseUsPage from "@/pages/WhyChooseUsPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:id" element={<ProductDetailsPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/why-choose-us" element={<WhyChooseUsPage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/faqs" element={<FaqsPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/db" element={<DbStatusPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminDashboardPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
