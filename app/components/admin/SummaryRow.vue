<script lang="ts">
import { defineComponent, computed } from 'vue'

export interface CertVerification {
  id: number | string
  certificateNumber: string
  company: string
  scope: string
  scheme: string
  expiryDate: string | null
  registrationDate: string
}

export default defineComponent({
  name: 'SummaryRow',
  props: {
    certificates: {
      type: Array as () => CertVerification[],
      required: true
    },
    showLastUpdated: {
      type: Boolean,
      default: true
    },
    lastUpdatedText: {
      type: String,
      default: 'Last updated'
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const getCurrentTime = () => new Date().toLocaleString()

    // Calculate summary values
    const total = computed(() => props.certificates.length)

    const suspended = computed(() => {
      return props.certificates.filter(cert => {
        if (!cert.expiryDate) return false
        const today = new Date()
        const expireDate = new Date(cert.expiryDate)
        const timeDifference = expireDate.getTime() - today.getTime()
        const daysDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24))
        return daysDifference <= 0
      }).length
    })

    const expiringSoon = computed(() => {
      return props.certificates.filter(cert => {
        if (!cert.expiryDate) return false
        const today = new Date()
        const expireDate = new Date(cert.expiryDate)
        const timeDifference = expireDate.getTime() - today.getTime()
        const daysDifference = Math.floor(timeDifference / (1000 * 60 * 60 * 24))
        return daysDifference > 0 && daysDifference <= 30
      }).length
    })

    return {
      getCurrentTime,
      total,
      suspended,
      expiringSoon
    }
  }
})
</script>

<template>
  <div class="p-4 bg-gray-50 border-b border-gray-200">
    <div class="flex items-center justify-between">
      <!-- Summary Items -->
      <div class="flex items-center gap-6">
                     <div class="text-sm">
               <span class="font-medium text-gray-900">Total Certificates:</span>
               <span v-if="loading" class="ml-2 text-lg font-bold text-gray-400">...</span>
               <span v-else class="ml-2 text-lg font-bold text-blue-600">{{ total }}</span>
             </div>
             <div class="text-sm">
               <span class="font-medium text-gray-900">Suspended:</span>
               <span v-if="loading" class="ml-2 text-lg font-bold text-gray-400">...</span>
               <span v-else class="ml-2 text-lg font-bold text-red-600">{{ suspended }}</span>
             </div>
             <div class="text-sm">
               <span class="font-medium text-gray-900">Expiring Soon:</span>
               <span v-if="loading" class="ml-2 text-lg font-bold text-gray-400">...</span>
               <span v-else class="ml-2 text-lg font-bold text-orange-600">{{ expiringSoon }}</span>
             </div>
      </div>

                   <!-- Last Updated -->
             <div v-if="showLastUpdated" class="text-xs text-gray-500">
               {{ lastUpdatedText }}: {{ loading ? 'Updating...' : getCurrentTime() }}
             </div>
    </div>
  </div>
</template>