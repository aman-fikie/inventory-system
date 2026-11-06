import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  Award,
  Ruler,
  Truck,
  ShoppingBag,
  Warehouse,
  Store,
  ClipboardList,
  Users,
  ShoppingCart,
  BarChart3,
  UserCog,
  ArrowLeftRight,
  ArrowDownUp,
  History,
  CreditCard,
  ReceiptText,
  X,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
        exact: true,
      },
    ],
  },
  {
    title: "CATALOG",
    items: [
      { name: "Products", path: "/dashboard/products", icon: Package },
      { name: "Categories", path: "/dashboard/categories", icon: Tags },
      { name: "Brands", path: "/dashboard/brands", icon: Award },
      { name: "Units", path: "/dashboard/units", icon: Ruler },
    ],
  },
  {
    title: "PROCUREMENT",
    items: [
      { name: "Stores & Registers", path: "/dashboard/stores", icon: Store },
      { name: "Suppliers", path: "/dashboard/suppliers", icon: Truck },
      {
        name: "Purchase Orders",
        path: "/dashboard/purchases",
        icon: ShoppingBag,
      },
      {
        name: "Goods Receipts",
        path: "/dashboard/goods-receipts",
        icon: ClipboardList,
      },
      {
        name: "Supplier Payments",
        path: "/dashboard/supplier-payments",
        icon: CreditCard,
      },
    ],
  },
  {
    title: "INVENTORY",
    items: [
      {
        name: "Stock Locations",
        path: "/dashboard/locations",
        icon: Warehouse,
      },
      { name: "Stock Balances", path: "/dashboard/stock", icon: ClipboardList },
      {
        name: "Stock Adjustments",
        path: "/dashboard/stock-adjustments",
        icon: ArrowDownUp,
      },
      {
        name: "Stock Transfers",
        path: "/dashboard/stock-transfers",
        icon: ArrowLeftRight,
      },
      {
        name: "Transactions Log",
        path: "/dashboard/stock-transactions",
        icon: History,
      },
    ],
  },
  {
    title: "SALES & CUSTOMERS",
    items: [
      { name: "Customers", path: "/dashboard/customers", icon: Users },
      { name: "POS", path: "/dashboard/pos", icon: ShoppingCart },
      { name: "Sales", path: "/dashboard/sales", icon: ReceiptText },
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      { name: "Users", path: "/dashboard/users", icon: UserCog },
      { name: "Reports", path: "/dashboard/reports", icon: BarChart3 },
    ],
  },
];

function Sidebar({ onClose }) {
  return (
    <aside
      className="relative flex h-full w-64 shrink-0 flex-col bg-[color-mix(in_oklab,var(--color-quantum)_70%,var(--color-muted))] shadow-2xl shadow-ink/20
                 before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:w-2.5 before:bg-ink/70 before:content-['']"
    >
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-surface/10 px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface shadow-lg shadow-ink/30">
            <Package size={20} className="text-quantum" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-surface">
              Mobile Shop
            </p>
            <p className="text-[10px] text-ice/70">Inventory System</p>
          </div>
        </div>

        {/* Close button — visible only on mobile */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-surface/80 hover:bg-surface/10 hover:text-surface lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-5 pl-4 pr-0">
        {navigation.map((group) => (
          <div key={group.title} className="mb-5">
            <p className="mb-1.5 px-3 text-[10px] font-bold tracking-widest text-ice/60">
              {group.title}
            </p>

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={!!item.exact}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? "rounded-l-full rounded-r-none bg-surface font-semibold text-ink " +
                            "before:absolute before:-top-5 before:right-0 before:h-5 before:w-5 before:rounded-br-[20px] before:shadow-[5px_5px_0_5px_var(--color-surface)] before:content-[''] " +
                            "after:absolute after:-bottom-5 after:right-0 after:h-5 after:w-5 after:rounded-tr-[20px] after:shadow-[5px_-5px_0_5px_var(--color-surface)] after:content-['']"
                          : "rounded-xl text-surface/85 hover:bg-surface/10 hover:text-surface"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={17}
                          className={`shrink-0 transition-colors ${
                            isActive
                              ? "text-quantum"
                              : "text-ice/70 group-hover:text-surface"
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-surface/10 px-5 py-3">
        <p className="text-center text-[10px] text-ice/60">
          Mobile Shop Management System
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
