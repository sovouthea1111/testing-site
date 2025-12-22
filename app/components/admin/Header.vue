<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { ref, type Ref } from 'vue'
import { Menu, Toast } from 'primevue'
import { useToast } from 'primevue/usetoast'
import Thumbnail from '~/components/admin/Thumbnail.vue'
import NotificationBell from '~/components/admin/notifications/NotificationBell.vue'
import { useAuth } from '~/composables/useAuth'

interface User {
    id?: number
    name?: string
    email?: string
    image?: string | { url: string }
}

const props = defineProps({
    isCollapsed: Boolean,
    expireCert: {
        type: Object,
        default: () => ({})
    }
})

const toast = useToast()
const { user: authUser, logout } = useAuth()
const user = authUser as Ref<User | null>

const emit = defineEmits(['toggle-menu', 'search-click', 'search-input'])
const menu = ref()
const searchValue = ref('')
const isLogout = ref(false)
const isLoggingOut = ref(false)
const items = [
    {
        label: 'Profile',
        icon: 'pi pi-user',
        command: () => { }
    },
    {
        label: 'Settings',
        icon: 'pi pi-cog',
        command: () => { }
    },
    {
        separator: true
    },
    {
        label: 'Logout',
        icon: 'pi pi-power-off',
        command: () => {
            handleOpenPopup()
        }
    }
]

const showProfile = (event: any) => {
    menu.value.toggle(event)
}

const toggleMenu = () => emit('toggle-menu')
const handleSearchClick = () => {
    emit('search-click', searchValue.value)
}

const handleSearchInput = (event: Event) => {
    const target = event.target as HTMLInputElement
    searchValue.value = target.value
    emit('search-input', searchValue.value)
}
const handleOpenPopup = () => {
    isLogout.value = !isLogout.value
}

const handleLogout = async () => {
    isLoggingOut.value = true
    try {
        const result = await logout()
        if (result?.success) {
            toast.add({
                severity: 'success',
                summary: 'Success',
                detail: result.message || 'Logged out successfully',
                life: 3000
            })
        }
    } finally {
        isLoggingOut.value = false
        isLogout.value = false
    }
}
</script>
<template>
    <Toast position="bottom-right" />
    <div class="flex flex-col w-full">
        <div
            class="w-full flex justify-between dark:border-b dark:border-b-gray-900 h-20 px-6 shadow-md dark:shadow-md dark:bg-gray-900">
            <div class="flex flex-row dark:text-white gap-4 items-center">
                <Icon @click="toggleMenu" :icon="props.isCollapsed
                    ? 'line-md:menu-unfold-left'
                    : 'line-md:menu-fold-right'
                    " class="cursor-pointer hover:text-primary transition-colors" width="24" height="24" />
                <slot name="breadcrumb"></slot>
            </div>
            <div class="flex flex-row items-center gap-4">
                <NotificationBell />

                <ClientOnly>
                    <template v-if="user">
                        <button @click.prevent="showProfile" class="rounded-full w-9 h-9 cursor-pointer">
                            <thumbnail css-image="w-9 h-9 object-cover rounded-full"
                                v-if="typeof user?.image === 'object'" class="w-full h-full" :image="user?.image" />
                            <img v-else class="w-full h-full object-cover rounded-full" :alt="user?.image"
                                :src="`/images/${user?.image}`" />
                        </button>
                        <Menu ref="menu" :model="items" :popup="true" class="dark:bg-gray-800 dark:text-white">
                            <template #start>
                                <div class="p-3 border-b dark:border-gray-700">
                                    <div class="flex items-center gap-3">
                                        <div class="w-12 h-12">
                                            <thumbnail css-image="w-12 h-12 rounded-full object-cover"
                                                v-if="typeof user?.image === 'object'" class="w-full h-full"
                                                :image="user?.image" />
                                            <img class="w-full h-full object-cover rounded-full" v-else
                                                :alt="user?.image" :src="`/images/${user?.image}`" />
                                        </div>
                                        <div>
                                            <h3 class="font-semibold dark:text-white">
                                                {{ user?.name }}
                                            </h3>
                                            <p class="text-sm dark:text-gray-400 text-gray-600">
                                                {{ user?.email }}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </template>
                        </Menu>
                    </template>
                    <template v-else>
                        <Icon icon="mingcute:user-4-line" class="cursor-pointer hover:text-primary transition-colors"
                            width="40" height="40" />
                    </template>
                    <template #fallback>
                        <div class="w-9 h-9 rounded-full bg-gray-200 animate-pulse"></div>
                    </template>
                </ClientOnly>
            </div>
        </div>
    </div>
    <Popup :is-popup="isLogout" :popup-logout="true" :is-loading="isLoggingOut" header="Logout" @keep="handleOpenPopup"
        @logout="handleLogout" />
</template>

<style scoped>
:deep(.p-button.p-button-outlined) {
    background-color: transparent;
}

:deep(.p-menu) {
    width: 256px !important;
    border-radius: 0.75rem;
    border: none;
    box-shadow:
        0 4px 6px -1px rgb(0 0 0 / 0.1),
        0 2px 4px -2px rgb(0 0 0 / 0.1);
    padding: 0;
}

:deep(.p-menu .p-menuitem-link) {
    padding: 0.75rem 1rem;
}

:deep(.p-menu .p-menuitem-link:hover) {
    background-color: #f3f4f6;
}
</style>
