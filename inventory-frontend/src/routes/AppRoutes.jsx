import { Routes, Route, Navigate } from "react-router-dom";

// Auth
import Login    from "../features/auth/LoginPage";
import Register from "../features/auth/RegisterPage";
import ProtectedRoute from "../components/common/ProtectedRoute";

// Layout
import DashboardLayout from "../layouts/dashboard/DashboardLayout";

// Dashboard
import Dashboard from "../pages/Dashboard/Dashboard";

// Stores
import StoresPage from "../features/stores/pages/StoresPage";

// Users
import UsersPage from "../features/users/pages/Users";

// Products
import ProductsPage       from "../features/products/pages/ProductsPage";
import ProductCreatePage  from "../features/products/pages/ProductCreatePage";
import ProductEditPage    from "../features/products/pages/ProductEditPage";
import ProductDetailsPage from "../features/products/pages/ProductDetailsPage";

// Catalog
import CategoriesPage from "../features/categories/pages/CategoriesPage";
import BrandsPage     from "../features/brands/pages/BrandsPage";
import UnitsPage      from "../features/units/pages/UnitsPage";

// Suppliers
import SuppliersPage       from "../features/suppliers/pages/SuppliersPage";
import CreateSupplierPage  from "../features/suppliers/pages/CreateSupplierPage";
import EditSupplierPage    from "../features/suppliers/pages/EditSupplierPage";
import SupplierDetailsPage from "../features/suppliers/pages/SupplierDetailsPage";

// Purchases
import PurchaseOrdersPage       from "../features/purchases/pages/PurchaseOrdersPage";
import CreatePurchaseOrderPage  from "../features/purchases/pages/CreatePurchaseOrderPage";
import EditPurchaseOrderPage    from "../features/purchases/pages/EditPurchaseOrderPage";
import PurchaseOrderDetailsPage from "../features/purchases/pages/PurchaseOrderDetailsPage";

// Goods receipts
import GoodsReceiptsPage       from "../features/purchases/pages/GoodsReceiptsPage";
import CreateGoodsReceiptPage  from "../features/purchases/pages/CreateGoodsReceiptPage";
import GoodsReceiptDetailsPage from "../features/purchases/pages/GoodsReceiptDetailsPage";

// Supplier payments
import SupplierPaymentsPage      from "../features/purchases/pages/SupplierPaymentsPage";
import CreateSupplierPaymentPage from "../features/purchases/pages/CreateSupplierPaymentPage";

// Inventory — locations & balances
import StockLocationsPage     from "../features/inventory/pages/StockLocationsPage";
import StockBalancesPage      from "../features/inventory/pages/StockBalancesPage";
import CreateStockLocationPage from "../features/inventory/pages/CreateStockLocationPage";
import EditStockLocationPage  from "../features/inventory/pages/EditStockLocationPage";

// Phase 5 — Adjustments & Transfers
import StockAdjustmentPage   from "../features/inventory/pages/StockAdjustmentPage";
import StockTransferPage     from "../features/inventory/pages/StockTransferPage";
import StockTransactionsPage from "../features/inventory/pages/StockTransactionsPage";

// Customers
import CustomersPage       from "../features/customers/pages/CustomersPage";
import CreateCustomerPage  from "../features/customers/pages/CreateCustomerPage";
import EditCustomerPage    from "../features/customers/pages/EditCustomerPage";
import CustomerDetailsPage from "../features/customers/pages/CustomerDetailsPage";

// POS
import PosPage from "../features/pos/pages/PosPage";

// Sales
import SalesPage       from "../features/sales/pages/SalesPage";
import SaleDetailsPage from "../features/sales/pages/SaleDetailsPage";

// Reports
import ReportsPage from "../features/reports/pages/ReportsPage";

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>

          {/* Dashboard home */}
          <Route index element={<Dashboard />} />

          {/* ── Stores & Registers ── */}
          <Route path="stores" element={<StoresPage />} />

          {/* ── Users ── */}
          <Route path="users" element={<UsersPage />} />

          {/* ── Products ── */}
          <Route path="products"              element={<ProductsPage />} />
          <Route path="products/create"       element={<ProductCreatePage />} />
          <Route path="products/:id/edit"     element={<ProductEditPage />} />
          <Route path="products/:id"          element={<ProductDetailsPage />} />

          {/* ── Catalog ── */}
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="brands"     element={<BrandsPage />} />
          <Route path="units"      element={<UnitsPage />} />

          {/* ── Suppliers ── */}
          <Route path="suppliers"             element={<SuppliersPage />} />
          <Route path="suppliers/create"      element={<CreateSupplierPage />} />
          <Route path="suppliers/:id/edit"    element={<EditSupplierPage />} />
          <Route path="suppliers/:id"         element={<SupplierDetailsPage />} />

          {/* ── Purchase Orders ── */}
          <Route path="purchases"             element={<PurchaseOrdersPage />} />
          <Route path="purchases/create"      element={<CreatePurchaseOrderPage />} />
          <Route path="purchases/:id/edit"    element={<EditPurchaseOrderPage />} />
          <Route path="purchases/:id"         element={<PurchaseOrderDetailsPage />} />

          {/* ── Goods Receipts ── */}
          <Route path="goods-receipts"        element={<GoodsReceiptsPage />} />
          <Route path="goods-receipts/create" element={<CreateGoodsReceiptPage />} />
          <Route path="goods-receipts/:id"    element={<GoodsReceiptDetailsPage />} />

          {/* ── Supplier Payments ── */}
          <Route path="supplier-payments"         element={<SupplierPaymentsPage />} />
          <Route path="supplier-payments/create"  element={<CreateSupplierPaymentPage />} />

          {/* ── Inventory ── */}
          <Route path="locations"              element={<StockLocationsPage />} />
          <Route path="locations/create"       element={<CreateStockLocationPage />} />
          <Route path="locations/:id/edit"     element={<EditStockLocationPage />} />
          <Route path="stock"                  element={<StockBalancesPage />} />

          {/* Phase 5 ── Adjustments & Transfers */}
          <Route path="stock-adjustments"  element={<StockAdjustmentPage />} />
          <Route path="stock-transfers"    element={<StockTransferPage />} />
          <Route path="stock-transactions" element={<StockTransactionsPage />} />

          {/* ── Customers ── */}
          <Route path="customers"              element={<CustomersPage />} />
          <Route path="customers/create"       element={<CreateCustomerPage />} />
          <Route path="customers/:id/edit"     element={<EditCustomerPage />} />
          <Route path="customers/:id"          element={<CustomerDetailsPage />} />

          {/* ── POS ── */}
          <Route path="pos" element={<PosPage />} />

          {/* ── Sales ── */}
          <Route path="sales"      element={<SalesPage />} />
          <Route path="sales/:id"  element={<SaleDetailsPage />} />

          {/* ── Reports ── */}
          <Route path="reports" element={<ReportsPage />} />

        </Route>
      </Route>

      {/* Redirects */}
      <Route path="/"  element={<Navigate to="/dashboard" replace />} />
      <Route path="*"  element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default AppRoutes;
