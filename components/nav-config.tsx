import type { ReactNode } from "react"
import {
  ClipboardListIcon,
  CpuIcon,
  HardHatIcon,
  LayoutGridIcon,
  MapIcon,
  SlidersHorizontalIcon,
} from "lucide-react"

export type SidebarNavItem = {
  title: string
  path?: string
  icon?: ReactNode
  subItems?: SidebarNavItem[]
}

export type SidebarNavGroup = {
  label?: string
  items: SidebarNavItem[]
}

export const navGroups: SidebarNavGroup[] = [
  {
    label: "Operations",
    items: [
      {
        title: "Fleet Command Center",
        path: "/",
        icon: <LayoutGridIcon />,
      },
      {
        title: "Geotechnical Pit Map",
        path: "/fleet-map",
        icon: <MapIcon />,
      },
    ],
  },
  {
    label: "Maintenance",
    items: [
      {
        title: "Maintenance CMMS Hub",
        path: "/analytics",
        icon: <ClipboardListIcon />,
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        title: "Fleet & Site Master Registry",
        path: "/registry",
        icon: <HardHatIcon />,
      },
      {
        title: "Site & Sector Parameters",
        path: "/site-config",
        icon: <SlidersHorizontalIcon />,
      },
    ],
  },
]

const auxiliaryRoutes: SidebarNavItem[] = [
  {
    title: "Perception & DTC Forensics",
    path: "/diagnostics",
    icon: <CpuIcon />,
  },
]

export const navLinks: SidebarNavItem[] = [
  ...navGroups.flatMap((group) =>
    group.items.flatMap((item) =>
      item.subItems?.length ? [item, ...item.subItems] : [item]
    )
  ),
  ...auxiliaryRoutes,
]
