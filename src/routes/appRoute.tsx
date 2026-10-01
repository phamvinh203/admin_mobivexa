import { lazy, Suspense, type ReactElement } from 'react'
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom'
import { Box } from '@mui/material'
import Header from '../components/common/Header'
import Footer from '../components/common/Footer'
import Sidebar from '../components/common/Sidebar'
import ErrorPage from '../components/common/Error'
import HomePage from '../pages/Home/HomePage'
import LoginPage from '../pages/Auth/LoginPage'
import UsersPage from '../pages/Users/UsersPage'
import CategoriesPage from '../pages/Categories/CategoriesPage'
import BrandsPage from '../pages/Brands/BrandsPage'
import TagsPage from '../pages/Tags/TagsPage'
import InventoryPage from '../pages/Inventory/InventoryPage'
import ProductsPage from '../pages/Products/ProductsPage'
import BannersPage from '../pages/Banners/BannersPage'
import OrdersPage from '../pages/Orders/OrdersPage'
import PaymentsPage from '../pages/Payments/PaymentsPage'
import ReviewsPage from '../pages/Reviews/ReviewsPage'
import CouponsPage from '../pages/Coupons/CouponsPage'
import BlogPostsPage from '../pages/BlogPosts/BlogPostsPage'
import BlogCategoriesPage from '../pages/BlogCategories/BlogCategoriesPage'
import BlogTagsPage from '../pages/BlogTags/BlogTagsPage'
import Loading from '../components/common/Loading'
import { isAuthenticated } from '../utils/auth'

// Hai trang này kéo theo cả TipTap/ProseMirror (~110KB gzip) mà phần lớn phiên làm việc
// không mở tới — tải riêng thay vì nhét vào bundle khởi động của mọi route.
const ProductFormPage = lazy(() => import('../pages/Products/ProductFormPage'))
const BlogPostFormPage = lazy(() => import('../pages/BlogPosts/BlogPostFormPage'))

function RequireAuth() {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

function RedirectIfAuthed({ children }: { children: ReactElement }) {
  if (isAuthenticated()) {
    return <Navigate to="/" replace />
  }
  return children
}

function MainLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Box sx={{ display: 'flex', flex: 1 }}>
        <Sidebar />
        <Box
          component="main"
          sx={{
            flex: 1,
            minWidth: 0,
            backgroundColor: 'var(--brand-paper)',
            backgroundImage:
              'linear-gradient(var(--brand-grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--brand-grid-line) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        >
          <Suspense fallback={<Loading fullScreen={false} />}>
            <Outlet />
          </Suspense>
        </Box>
      </Box>
      <Footer />
    </Box>
  )
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <RedirectIfAuthed>
              <LoginPage />
            </RedirectIfAuthed>
          }
        />
        <Route element={<RequireAuth />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/tags" element={<TagsPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/new" element={<ProductFormPage />} />
            <Route path="/products/:id/edit" element={<ProductFormPage />} />
            <Route path="/banners" element={<BannersPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/coupons" element={<CouponsPage />} />
            <Route path="/blog/posts" element={<BlogPostsPage />} />
            <Route path="/blog/posts/new" element={<BlogPostFormPage />} />
            <Route path="/blog/posts/:id/edit" element={<BlogPostFormPage />} />
            <Route path="/blog/categories" element={<BlogCategoriesPage />} />
            <Route path="/blog/tags" element={<BlogTagsPage />} />
            <Route path="*" element={<ErrorPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
