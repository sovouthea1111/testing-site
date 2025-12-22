<script setup lang="ts">
import { ref, computed } from 'vue';
import { Icon } from '@iconify/vue';
import ACMCertLogo from './ACMCertLogo.vue';
import MenuItem from './navigation/MenuItem.vue';
import SubMenuItem from './navigation/SubMenuItem.vue';
import MobileNavigation from './navigation/MobileNavigation.vue';

const certificationItems = [
  { id: "cert-env", type: "link" as const, name: "Environmental Management", href: "/certification/environmental-management" },
  { id: "cert-ohs", type: "link" as const, name: "Occupation Health and Safety Management", href: "/certification/occupation-safety-management" },
  { id: "cert-prof", type: "link" as const, name: "Personal Professional Development", href: "/certification/professional-development" },
  { id: "cert-qual", type: "link" as const, name: "Quality Management", href: "/certification/quality-management" },
  { id: "cert-info", type: "link" as const, name: "Information Security Management", href: "/certification/info-security-management" },
  { id: "cert-food", type: "link" as const, name: "Food Safety Management", href: "/certification/food-safety-management" }
];

const servicesItems = [
  { id: 'serv-news', type: "link" as const, name: 'News and Recruitment', href: '/services/news-and-recruitment' },
  { id: 'serv-docs', type: "link" as const, name: 'Document Verification', href: '/services/document-verification' },
];

const mobileMenuItems = computed(() => [
  { id: 'about', type: 'link' as const, name: 'About Us', href: '/about-us' },
  {
    id: 'certification',
    type: 'submenu' as const,
    name: 'Certification',
    children: certificationItems
  },
  {
    id: 'services',
    type: 'submenu' as const,
    name: 'Services',
    children: servicesItems
  },
  { id: 'customer', type: 'link' as const, name: 'Customer Relationship', href: '/customer-relationship' },
  { id: 'contacts', type: 'link' as const, name: 'Contacts', href: '/contacts' },
]);

</script>

<template>
  <div class="sticky top-0 z-50">
    <!-- Top Bar -->
    <div class="bg-primary">
      <div class="h-6 md:h-6 max-w-screen-xl px-8 md:px-12 flex justify-end text-center gap-4 md:gap-6 mx-auto">
        <NuxtLink to="/services/document-verification" class="flex items-center gap-1.5 text-white hover:text-gray-200 text-xs md:text-sm">
          <Icon class="w-4 h-4 md:w-5 md:h-5" icon="basil:document-solid" />
          Document Verification
        </NuxtLink>
        <a href="https://www.acmcert.com/international-locations/" target="_blank" class="flex items-center gap-1.5 text-white hover:text-gray-200 text-xs md:text-sm">
          <Icon class="w-4 h-4 md:h-5 md:w-5" icon="gridicons:globe" />
          International Offices
        </a>
      </div>
    </div>

    <!-- Main Navigation -->
    <nav class="dark:bg-white bg-white text-black drop-shadow-lg">
      <div class="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto py-2.5 px-8 md:px-12">
        <ACMCertLogo />

        <!-- Mobile Menu Toggle -->
        <MobileNavigation :mobileMenuItems="mobileMenuItems" />

        <!-- Desktop Menu -->
        <div class="hidden sm:block sm:w-auto" id="navbar-desktop-menu">
          <ul class="flex flex-col font-medium rounded-lg sm:flex-row sm:space-x-5 md:space-x-7 sm:mt-0 sm:flex-wrap md:justify-between">
            <MenuItem link="/about-us" name="About Us" />

            <SubMenuItem name="Certification" uniqueID="desktop-certificate" :isFooterSubmenu="false">
              <MenuItem
                v-for="item in certificationItems"
                :key="item.id"
                :isDropdown="true"
                :name="item.name"
                :link="item.href"
              />
            </SubMenuItem>

            <SubMenuItem name="Services" uniqueID="desktop-services" :isFooterSubmenu="false">
              <MenuItem
                v-for="item in servicesItems"
                :key="item.id"
                :isDropdown="true"
                :name="item.name"
                :link="item.href"
              />
            </SubMenuItem>

            <MenuItem link="/customer-relationship" name="Customer Relationship" />
            <MenuItem link="/contacts" name="Contacts" />
          </ul>
        </div>
      </div>
    </nav>
  </div>
</template>

<style scoped>
/* Additional styles if needed */
</style>
