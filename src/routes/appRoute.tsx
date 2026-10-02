import { lazy, Suspense, type ReactElement } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router-dom'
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
import SupportPage from '../pages/Support/SupportPage'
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

// Data router thay vì BrowserRouter + Routes: useUnsavedGuard (chặn rời trang
// khi form thêm/sửa còn thay đổi chưa lưu) dựa trên useBlocker, mà useBlocker
// chỉ hoạt động với data router.
const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <RedirectIfAuthed>
        <LoginPage />
      </RedirectIfAuthed>
    ),
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/users', element: <UsersPage /> },
          { path: '/categories', element: <CategoriesPage /> },
          { path: '/brands', element: <BrandsPage /> },
          { path: '/tags', element: <TagsPage /> },
          { path: '/inventory', element: <InventoryPage /> },
          { path: '/products', element: <ProductsPage /> },
          { path: '/products/new', element: <ProductFormPage /> },
          { path: '/products/:id/edit', element: <ProductFormPage /> },
          { path: '/banners', element: <BannersPage /> },
          { path: '/orders', element: <OrdersPage /> },
          { path: '/payments', element: <PaymentsPage /> },
          { path: '/reviews', element: <ReviewsPage /> },
          { path: '/coupons', element: <CouponsPage /> },
          { path: '/support', element: <SupportPage /> },
          { path: '/blog/posts', element: <BlogPostsPage /> },
          { path: '/blog/posts/new', element: <BlogPostFormPage /> },
          { path: '/blog/posts/:id/edit', element: <BlogPostFormPage /> },
          { path: '/blog/categories', element: <BlogCategoriesPage /> },
          { path: '/blog/tags', element: <BlogTagsPage /> },
          { path: '*', element: <ErrorPage /> },
        ],
      },
    ],
  },
])

export default function AppRoutes() {
  return <RouterProvider router={router} />
}
