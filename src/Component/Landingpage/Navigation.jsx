import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { Link } from "react-router-dom"
import { ModeToggle } from "@/components/mode-toggle"

const Navigation = () => {
  return (
    <div className="p-4 flex justify-between items-center bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 dark:bg-gray-950/95 border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="text-xl font-bold text-foreground">GroceroOS</div>
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger className="bg-transparent"> Home </NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid gap-3 p-6 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
                <li className="row-span-3">
                  <NavigationMenuLink asChild>
                    <a
                      className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-muted/50 to-muted p-6 no-underline outline-none focus:shadow-md"
                      href="/"
                    >
                      <div className="mb-2 mt-4 text-lg font-medium text-foreground">
                        POS System
                      </div>
                      <p className="text-sm leading-tight text-muted-foreground">
                        Modern Point of Sale system for your business.
                      </p>
                    </a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a
                      href="/docs"
                      className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                    >
                      <div className="text-sm font-medium leading-none text-foreground">Introduction</div>
                      <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                        Learn about the core features.
                      </p>
                    </a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a
                      href="/docs/installation"
                      className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                    >
                      <div className="text-sm font-medium leading-none text-foreground">Installation</div>
                      <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                        How to install and configure.
                      </p>
                    </a>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger className="bg-transparent"> Features </NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
                {components.map((component) => (
                  <li key={component.title}>
                    <NavigationMenuLink asChild>
                      <a
                        href={component.href}
                        className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                      >
                        <div className="text-sm font-medium leading-none text-foreground">{component.title}</div>
                        <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                          {component.description}
                        </p>
                      </a>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="/docs" className={navigationMenuTriggerStyle()}>
              Documentation
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <div className="flex gap-2 items-center">
        <ModeToggle />
        <Link to="/sign-in">
          <button className="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-md hover:bg-primary/90 transition-colors">Login</button>
        </Link>
      </div>
    </div>
  )
}

const components = [
  {
    title: "Inventory Management",
    href: "/features/inventory-management",
    description:
      "Track stock levels in real time, manage purchases, low-stock alerts, and complete item history.",
  },
  {
    title: "Billing & Invoicing",
    href: "/features/billing",
    description:
      "Quick and accurate billing with thermal printer support, discount options, barcode scanning, and customer receipts.",
  },
  {
    title: "GST & Tax Management",
    href: "/features/gst-management",
    description:
      "Automatic GST calculation, proper tax splits, GST-enabled invoices, and exportable reports for filing.",
  },
  {
    title: "Supplier & Purchase Orders",
    href: "/features/purchase-orders",
    description:
      "Maintain supplier lists, track purchase orders, manage incoming stock, and handle returns easily.",
  },
  {
    title: "Sales Analytics",
    href: "/features/sales-analytics",
    description:
      "Daily, weekly, and monthly sales insights with charts, top-selling products, and profit/loss tracking.",
  },
  {
    title: "Customer Management",
    href: "/features/customer-management",
    description:
      "Store customer details, track customer purchases, loyalty points, credits, and behaviour insights.",
  },
  {
    title: "Barcode & SKU System",
    href: "/features/barcode-system",
    description:
      "Generate and scan barcodes, assign SKUs, and streamline checkout and inventory updates.",
  },
  {
    title: "Multi-Store Support",
    href: "/features/multi-store",
    description:
      "Manage multiple outlets with unified stock, centralized reporting, and staff-level permissions.",
  },
  {
    title: "Expense Tracking",
    href: "/features/expense-tracking",
    description:
      "Record store expenses, categorize spending, and view reports for better profit visibility.",
  },
  {
    title: "User Roles & Permissions",
    href: "/features/user-roles",
    description:
      "Manage staff access, restrict features by role, and maintain an audit log of all actions.",
  },
];

export default Navigation