<script setup lang="ts">
import MenuItem from './navigation/MenuItem.vue';
import SubMenuItem from './navigation/SubMenuItem.vue';
import ACMCertLogo from './ACMCertLogo.vue';
</script>

<template>
  <div>
    <footer class="dark:bg-white bg-white">
      <div class="mx-auto w-full max-w-screen-xl p-8 pt-12 md:pt-20 md:px-12">
        <ACMCertLogo class="sm:hidden"></ACMCertLogo>
        <div
          class="grid grid-cols-2 gap-8 py-6 sm:py-0 sm:flex sm:justify-between list-none"
        >
          <ul>
            <MenuItem
              class="min-w-max"
              :isFooterMenu="true"
              name="About us"
              link="/about-us"
            />
            <li class="hidden sm:block mt-4">
              <ACMCertLogo></ACMCertLogo>
            </li>
          </ul>
          <div class="hidden sm:block">
            <MenuItem :isFooterMenu="true" name="Certificate" />
            <ul
              class="text-m-p-s space-y-4 mt-4 text-neutral font-medium md:text-d-p-s"
            >
              <MenuItem
                class="hover:underline"
                :none="true"
                name="Environmental Management"
                link="/certification/environmental-management"
              />
              <MenuItem
                class="hover:underline"
                :none="true"
                name="Occupation Health and Safety Management"
                link="/certification/occupation-safety-management"
              />
              <MenuItem
                class="hover:underline"
                :none="true"
                name="Personal Professional Development"
                link="/certification/professional-development"
              />
              <MenuItem
                class="hover:underline"
                :none="true"
                name="Quality Management"
                link="/certification/quality-management"
              />
              <MenuItem
                class="hover:underline"
                :none="true"
                name="Information Security Management"
                link="/certification/info-security-management"
              />
              <MenuItem
                class="hover:underline"
                :none="true"
                name="Food Safety Management"
                link="/certification/food-safety-management"
              />
            </ul>
          </div>
          <div class="sm:hidden">
            <SubMenuItem
              uniqueID="certificate-footer"
              name="Certification"
              :isFooterSubmenu="true"
            >
              <MenuItem
                :isDropdown="true"
                name="Environmental Management"
                link="/certification/environmental-management"
              />
              <MenuItem
                :isDropdown="true"
                name="Occupation Health and Safety Management"
                link="/certification/occupation-safety-management"
              />
              <MenuItem
                :isDropdown="true"
                name="Personal Professional Development"
                link="/certification/professional-development"
              />
              <MenuItem
                :isDropdown="true"
                name="Quality Management"
                link="/certification/quality-management"
              />
              <MenuItem
                :isDropdown="true"
                name="Information Security Management"
                link="/certification/info-security-management"
              />
              <MenuItem
                :isDropdown="true"
                name="Food Safety Management"
                link="/certification/food-safety-management"
              />
            </SubMenuItem>
          </div>
          <div class="hidden sm:block">
            <MenuItem :isFooterMenu="true" name="Services" />
            <ul
              class="text-m-p-s space-y-4 mt-4 text-neutral font-medium md:text-d-p-s"
            >
              <MenuItem
                class="hover:underline"
                :none="true"
                link="/services/news-and-recruitment"
                name="News and Recruitment"
              />
              <MenuItem
                class="hover:underline"
                :none="true"
                link="/services/document-verification"
                name="Document Verification"
              />
            </ul>
          </div>
          <div class="sm:hidden">
            <SubMenuItem
              uniqueID="services-footer"
              name="Services"
              :isFooterSubmenu="true"
            >
              <MenuItem
                :isDropdown="true"
                link="/services/news-and-recruitment"
                name="News and Recruitment"
              />
              <MenuItem
                :isDropdown="true"
                link="/services/document-verification"
                name="Document Verification"
              />
            </SubMenuItem>
          </div>
          <MenuItem
            :isFooterMenu="true"
            name="Customer Relationship"
            link="/customer-relationship"
          />
          <MenuItem :isFooterMenu="true" name="Contacts" link="/contacts" />
        </div>
      </div>
      <div class="dark:bg-black-15 bg-black-15">
        <div
          class="text-black max-w-screen-xl w-full h-full px-8 py-3 md:flex md:items-center md:justify-between mx-auto text-m-p-xs md:text-d-p-xs font-medium flex gap-x-5 gap-y-3 flex-wrap"
        >
          <span class="">
            No 18E0, St.K4B Phumi, Trung Morn St, Phnom Penh, Cambodia
          </span>
          <span
            ><a
              href="mailto:inquiry@acmcertindochina.com"
              class="hover:underline"
              >inquiry@acmcertindochina.com</a
            ></span
          >
          <span
            ><a href="tel:+88523673088" class="hover:underline"
              >+885 23 6730 888</a
            ></span
          >
          <span>www.acmcert.com</span>
          <span class="font-extrabold">
            ACMCert Indochina (Cambodia) Co., Ltd © {{ new Date().getFullYear() }}
          </span>
        </div>
      </div>
    </footer>
  </div>
</template>

