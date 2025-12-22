import { computed } from 'vue'
import { useAsyncData } from '#app'
import { allMenuSections } from '~/composables/admin/menu-section'
export  interface AboutField
{
    id?: string;
    title?: string;
    description?: string;
    image?: string;
    alt?: string;
    urlSection?: string;
    heroId?: any;
    createdAt?: string;
}

export const useAboutMenuSections = () => {
    const { data: menuSectionsData, pending, refresh } = useAsyncData(
        'create-about-menu-sections',
        async () => {
            const res = await allMenuSections(1, 1000, '')
            if (Array.isArray(res)) return res
            return res.data?.data || res.data || []
        }
    )

    const menuSectionOptions = computed(() => {
        return (
            menuSectionsData.value
                ?.filter(
                    (section: any) =>
                        section.category === 'About Us'
                )
                .map((section: any) => ({
                    id: section.id,
                    label: section.category
                })) || []
        )
    })

    return {
        menuSectionsData,
        menuSectionOptions,
        pending,
        refresh
    }
}