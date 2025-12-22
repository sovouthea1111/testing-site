interface countItem {
  name: string
  number: string
  url: string
  icon: string
}

export const dashboardItems: countItem[] = [
  {
    name: 'Certificates',
    number: '1000',
    url: 'certificate',
    icon: 'mingcute:certificate-line'
  },
  { name: 'Companies', number: '1000', url: 'company', icon: 'mdi:company' },
  {
    name: 'Certifications',
    number: '4000',
    url: 'pages/certification',
    icon: 'material-symbols:folder-copy-outline'
  },
  {
    name: 'Categories',
    number: '300',
    url: 'categories',
    icon: 'carbon:categories'
  },
  {
    name: 'Sub Categories',
    number: '100',
    url: 'sub-category',
    icon: 'carbon:category'
  },
  { name: 'Users', number: '800', url: 'user', icon: 'mingcute:group-3-line' }
]
