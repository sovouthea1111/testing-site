export interface DashboardItem {
    name: string
    number: string
    url: string
    icon: string
}

export const dashboardItems: DashboardItem[] = [
    {
        name: 'Certificates',
        number: '0',
        url: 'cert-verification',
        icon: 'mingcute:certificate-line'
    },
    {
        name: 'Companies',
        number: '0',
        url: 'company',
        icon: 'mdi:company'
    },
    {
        name: 'Certifications',
        number: '0',
        url: 'certification',
        icon: 'material-symbols:folder-copy-outline'
    },
    {
        name: 'Categories',
        number: '0',
        url: 'category',
        icon: 'carbon:categories'
    },
    {
        name: 'Sub Categories',
        number: '0',
        url: 'sub-category',
        icon: 'carbon:category'
    },
    {
        name: 'Users',
        number: '0',
        url: 'user',
        icon: 'mingcute:group-3-line'
    }
]
