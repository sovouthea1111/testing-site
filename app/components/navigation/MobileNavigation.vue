<script setup lang="ts">
import { ref } from 'vue';
import { Icon } from '@iconify/vue';
import ACMCertLogo from '../ACMCertLogo.vue';
import { useRoute } from 'vue-router';

interface MenuItem {
  id: string;
  type: 'link' | 'submenu';
  name: string;
  href?: string;
  children?: MenuItem[];
}

const props = defineProps<{
  mobileMenuItems: MenuItem[];
}>();

const isOpen = ref(false);
const activeSubmenu = ref<string | null>(null);
const route = useRoute();

function toggleMenu() {
  isOpen.value = !isOpen.value;
}

function toggleSubmenu(id: string) {
  activeSubmenu.value = activeSubmenu.value === id ? null : id;
}

function closeMenu() {
  isOpen.value = false;
  activeSubmenu.value = null;
}
</script>

<template>
  <div>
    <!-- Mobile Menu Button -->
    <button ref="hamburgerButton" @click="toggleMenu"
      class="hamburger sm:hidden fixed top-[30px] right-5 bg-[#a4cb3c] cursor-pointer p-2.5 w-11 h-11 flex items-center justify-center z-[1001]"
      :class="{ active: isOpen }" aria-label="Toggle Menu" aria-controls="main-nav-menu" :aria-expanded="isOpen">
      <span class="bar"></span>
      <span class="bar"></span>
      <span class="bar"></span>
    </button>

    <!-- Mobile Menu Overlay -->
    <Teleport to="body">
      <div v-if="isOpen" class="nav-menu bg-secondary text-gray-100" :class="{ active: isOpen }" id="main-nav-menu"
        role="menu">
        <!-- Close Button inside the menu -->
        <button @click="toggleMenu"
          class="absolute top-[30px] right-5 bg-[#a4cb3c] cursor-pointer p-2.5 w-11 h-11 flex items-center justify-center z-[1002]"
          aria-label="Close Menu">
          <Icon icon="heroicons:x-mark" class="w-8 h-8 text-white" />
        </button>

        <!-- Logo inside menu if needed, or just the list -->
        <div class="flex justify-between items-center p-4 border-b sm:hidden" v-if="false">
          <!-- Optional header inside menu if you want it, but your CSS manages full screen -->
        </div>

        <ul class="w-full">
          <li v-for="item in mobileMenuItems" :key="item.id"
            class="nav-item relative w-full text-center my-4 opacity-0 translate-y-5 transition-all duration-300 ease-in-out"
            :class="{ 'has-submenu': item.type === 'submenu', 'submenu-open': item.type === 'submenu' && activeSubmenu === item.id }"
            role="none">

            <!-- Link Type -->
            <div v-if="item.type === 'link'" role="menuitem">
              <NuxtLink :to="item.href"
                class="nav-link inline-block py-4 px-8 font-heading text-2xl text-text font-medium transition-all duration-300 ease-in-out relative hover:text-primary hover:scale-105"
                @click="closeMenu">
                {{ item.name }}
              </NuxtLink>
            </div>

            <!-- Submenu Type -->
            <div v-else-if="item.type === 'submenu'" class="relative" role="menuitem" aria-haspopup="true"
              :aria-expanded="activeSubmenu === item.id">
              <div class="flex items-center justify-center">
                <button @click.prevent="toggleSubmenu(item.id)"
                  class="nav-link inline-block py-4 px-8 font-heading text-2xl text-text font-medium transition-all duration-300 ease-in-out relative hover:text-primary hover:scale-105">
                  {{ item.name }}
                </button>
                <button @click="toggleSubmenu(item.id)"
                  class="submenu-toggle inline-block align-middle ml-2.5 w-7.5 h-7.5 relative"
                  :class="{ active: activeSubmenu === item.id }"
                  :aria-label="'Toggle ' + item.name + ' Submenu'"></button>
              </div>

              <ul :id="'submenu-' + item.id"
                class="sub-menu block max-h-0 overflow-hidden bg-transparent transition-all duration-400 ease-out p-0 m-0 mt-0 opacity-0"
                :class="{ active: activeSubmenu === item.id }" role="menu">
                <li v-for="child in item.children" :key="child.id"
                  class="sub-item opacity-0 translate-y-2.5 transition-all duration-300 ease-in-out">
                  <NuxtLink :to="child.href"
                    class="sub-link block py-3 px-4 text-xl font-body text-gray-300 transition-colors duration-300 ease-in-out font-light hover:text-primary focus:text-primary"
                    @click="closeMenu">
                    {{ child.name }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>


<style scoped>
.hamburger .bar {
  display: block;
  width: 28px;
  height: 2.5px;
  margin: 5px auto;
  background-color: white;
  transition: all 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55);
  position: absolute;
  border-radius: 2px;
}

.hamburger .bar:nth-child(1) {
  transform: translateY(-8px);
}

.hamburger .bar:nth-child(3) {
  transform: translateY(8px);
}

.hamburger.active .bar {
  background-color: #252563;
}

.hamburger.active .bar:nth-child(1) {
  transform: translateY(0) rotate(135deg);
}

.hamburger.active .bar:nth-child(2) {
  transform: scale(0);
  opacity: 0;
}

.hamburger.active .bar:nth-child(3) {
  transform: translateY(0) rotate(-135deg);
}

.hamburger.active {
  z-index: 1002;
}

.nav-menu {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: fixed;
  inset: 0;
  opacity: 0;
  visibility: hidden;
  transform: translateY(20px) scale(0.98);
  transition: opacity 0.5s ease, visibility 0s linear 0.5s, transform 0.5s ease;
  pointer-events: none;
  z-index: 1000;
  overflow-y: auto;
  padding: 80px 20px 60px;
}

@media (min-width: 640px) {

  .nav-menu,
  .hamburger {
    display: none;
  }
}

@media (max-width: 639.98px) {
  .nav-menu.active {
    opacity: 1;
    visibility: visible;
    transform: translateY(0) scale(1);
    transition: opacity 0.5s ease, visibility 0s linear 0s, transform 0.5s ease;
    pointer-events: auto;
  }
}

@media (max-width: 639.98px) {
  .nav-menu.active .nav-item {
    opacity: 1;
    transform: translateY(0);
    transition: opacity 0.4s ease, transform 0.4s ease;
  }

  .nav-menu.active .nav-item:nth-child(1) {
    transition-delay: 0.25s;
  }

  .nav-menu.active .nav-item:nth-child(2) {
    transition-delay: 0.35s;
  }

  .nav-menu.active .nav-item:nth-child(3) {
    transition-delay: 0.45s;
  }

  .nav-menu.active .nav-item:nth-child(4) {
    transition-delay: 0.55s;
  }

  .nav-menu.active .nav-item:nth-child(5) {
    transition-delay: 0.65s;
  }
}

.submenu-toggle::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 8px;
  height: 8px;
  border-style: solid;
  border-color: #627251;
  border-width: 0 2px 2px 0;
  transform: translate(-50%, -75%) rotate(45deg);
  transition: transform 0.3s ease, border-color 0.3s ease;
}

.submenu-toggle.active::before {
  transform: translate(-50%, -25%) rotate(-135deg);
  border-color: rgb(164, 203, 60);
}

.sub-menu.active {
  max-height: 500px;
  margin-top: 0.5rem;
  opacity: 1;
}

@media (max-width: 639.98px) {
  .sub-menu.active .sub-item {
    opacity: 1;
    transform: translateY(0);
    transition: opacity 0.3s ease, transform 0.3s ease;
  }

  .sub-menu.active .sub-item:nth-child(1) {
    transition-delay: 0.1s;
  }

  .sub-menu.active .sub-item:nth-child(2) {
    transition-delay: 0.15s;
  }

  .sub-menu.active .sub-item:nth-child(3) {
    transition-delay: 0.2s;
  }
}

.nav-item.has-submenu.submenu-open>div>.nav-link,
.nav-item.has-submenu.submenu-open>div>button.nav-link {
  color: rgb(164, 203, 60);
}
</style>
