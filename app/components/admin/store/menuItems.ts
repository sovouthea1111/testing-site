interface MenuItem {
    name: string;
    url: string;
    icon: string;
    height: number,
    width: number,
    subItems: any
}

export const menus: MenuItem[] = [
    { name: "Dashboard", url: "/admin", icon: "nrk:category", height: 24, width: 24, subItems: "" },
    {
        name: "Certificate",
        url: "/admin/certificate-list",
        icon: "mingcute:certificate-line",
        height: 26,
        width: 26,
        subItems: [
            {
                name: "Company",
                url: "/admin/company",
                icon: "mdi:company",
                width: 20,
                height: 20
            },
            {
                name: "Cert-Verification",
                url: "/admin/cert-verification",
                icon: "mdi:certificate-outline",
                width: 20,
                height: 20
            },
        ]
    },
    {
        name: "Reports",
        url: "/admin/reports",
        icon: "mingcute:certificate-line",
        height: 26,
        width: 26,
        subItems: [
            {
                name: "Certificate Suspended",
                url: "/admin/reports/certificate-suspended",
                icon: "mdi:certificate-outline",
                width: 20,
                height: 20
            },
        ]
    },
    {
        name: "Pages",
        url: "/admin/pages",
        icon: "material-symbols:folder-copy-outline",
        height: 26,
        width: 26,
        subItems: [
            {
                name: "About",
                url: "/admin/about",
                icon: "mdi:user-group",
                width: 20,
                height: 20
            },
            {
                name: "Certification",
                url: "/admin/certification",
                icon: "material-symbols:folder-copy-outline",
                width: 20,
                height: 20
            },
            {
                name: "Recruitment",
                url: "/admin/recruitment",
                icon: "fluent-mdl2:recruitment-management",
                width: 20,
                height: 20
            }
        ]
    },
    {
        name: "Menu Section",
        url: "/admin/menu",
        icon: "lets-icons:menu",
        height: 26,
        width: 26,
        subItems: [
            {
                name: "Categories",
                url: "/admin/category",
                icon: "carbon:categories",
                width: 20,
                height: 20
            },
            {
                name: "Sub Category",
                url: "/admin/sub-category",
                icon: "carbon:category",
                width: 20,
                height: 20
            },
            {
                name: "Hero Section",
                url: "/admin/menu-section",
                icon: "mingcute:section-line",
                width: 20,
                height: 20
            },

        ]
    },
    {
        name: "User Management",
        url: "/admin/user-management",
        icon: "stash:user-cog",
        height: 26,
        width: 26,
        subItems: [
            {
                name: "Users",
                url: "/admin/user",
                icon: "mingcute:group-3-line",
                width: 20,
                height: 20
            }
        ]
    },
];
