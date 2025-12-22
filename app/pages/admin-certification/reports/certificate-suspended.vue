<script lang="ts">
  definePageMeta({
    layout: 'admin-certification-layout'
  })
  import { defineComponent, ref, computed, watch } from 'vue'
  import NoData from '~/components/admin/NoData.vue'
  import Toast from '~/components/admin/Toast.vue'
  import TimePeriodSelector, {
    type TimePeriod
  } from '~/components/admin/TimePeriodSelector.vue'
  import MonthYearFilters from '~/components/admin/MonthYearFilters.vue'
  import SummaryRow from '~/components/admin/SummaryRow.vue'
  import DataTable from 'primevue/datatable'
  import Column from 'primevue/column'
  import Button from 'primevue/button'
  import Badge from 'primevue/badge'
  import Dialog from 'primevue/dialog'
  import { Icon } from '@iconify/vue'
  import CalendarMonth from '~/components/admin/CalendarMonth.vue'
  import { useRouter, useRoute } from 'vue-router'
  import {
    getSuspendedCertificates,
    exportSuspendedCertificatesExcel
  } from '~/composables/admin/reports-api'

  interface CertVerification {
    id: number | string
    certificateNumber: string
    company: string
    scope: string
    scheme: string
    expiryDate: string | null
    registrationDate: string
  }

  export default defineComponent({
    name: 'ListCertificateSuspend',
    components: {
      CalendarMonth,
      Icon,
      NoData,
      DataTable,
      Column,
      Button,
      Badge,
      Dialog,
      Toast,
      TimePeriodSelector,
      MonthYearFilters,
      SummaryRow
    },
    props: {
      certificates: {
        type: Array as () => CertVerification[],
        default: () => []
      },
      csrf_token: {
        type: String,
        default: ''
      }
    },
    setup(props) {
      const route = useRoute()
      const router = useRouter()

      const urlYear = route.query.selectByYear as string
      const urlMonth = route.query.selectByMonth as string
      const urlTimePeriod = route.query.timePeriod as string
      const urlInputSearch = route.query.InputSearch as string

      const selectedMonth = ref<string>(
        urlMonth || new Date().toISOString().slice(5, 7)
      )
      const selectedYear = ref<number>(
        urlYear ? parseInt(urlYear) : new Date().getFullYear()
      )
      const selectedPeriod = ref<'lastMonth' | 'currentMonth' | 'upcoming'>(
        (urlTimePeriod as 'lastMonth' | 'currentMonth' | 'upcoming') ||
          'currentMonth'
      )
      const globalFilterValue = ref(urlInputSearch || '')

      const showToast = ref(false)
      const status = ref('')
      const message = ref('')

      const showExportConfirm = ref(false)

      const showMonthYearFilters = ref(false)

      const isLoading = ref(false)

      const localCertificates = ref<CertVerification[]>(
        props.certificates || []
      )

      const updateRouteWithFilters = async () => {
        isLoading.value = true

        const queryParams = {
          timePeriod: selectedPeriod.value,
          selectByMonth: selectedMonth.value,
          selectByYear: selectedYear.value,
          InputSearch: globalFilterValue.value
        }

        try {
          await router.replace({
            path: '/admin-certification/reports/certificate-suspended',
            query: queryParams as any
          })

          const response = await getSuspendedCertificates(queryParams)
          if (response && response.certificates) {
            localCertificates.value = response.certificates
          } else if (Array.isArray(response)) {
            localCertificates.value = response
          }
        } catch (error) {
          showToast.value = true
          message.value = 'Failed to load data'
          status.value = 'error'
          setTimeout(() => {
            showToast.value = false
          }, 3000)
        } finally {
          setTimeout(() => {
            isLoading.value = false
          }, 500)
        }
      }

      watch(selectedPeriod, async newPeriod => {
        if (newPeriod) {
          await updateRouteWithFilters()
        }
      })

      watch(selectedYear, async (newYear, oldYear) => {
        if (newYear && newYear !== oldYear) {
          await updateRouteWithFilters()
        }
      })

      watch(selectedMonth, async (newMonth, oldMonth) => {
        if (newMonth && newMonth !== oldMonth) {
          await updateRouteWithFilters()
        }
      })

      watch(globalFilterValue, async newSearch => {
        if (newSearch !== undefined) {
          await updateRouteWithFilters()
        }
      })

      watch(
        () => props.certificates,
        newCertificates => {
          if (newCertificates && newCertificates.length > 0) {
            localCertificates.value = newCertificates
          }
        },
        { immediate: true }
      )

      const fetchInitialCertificates = async () => {
        await updateRouteWithFilters()
      }

      fetchInitialCertificates()

      const filteredCertificates = computed(() => {
        const certificates =
          localCertificates.value.length > 0
            ? localCertificates.value
            : props.certificates || []

        if (isLoading.value && (!certificates || certificates.length === 0)) {
          return []
        }

        return certificates
      })

      const canExport = computed(() => {
        return selectedYear.value && !isLoading.value
      })

      const exportButtonText = computed(() => {
        if (!selectedYear.value) return 'Select Year to Export'
        if (!selectedMonth.value || selectedMonth.value === '')
          return `Export Year ${selectedYear.value}`
        return 'Export Excel'
      })

      const filterStatusText = computed(() => {
        if (!selectedYear.value) return 'No filters selected'
        if (!selectedMonth.value || selectedMonth.value === '')
          return `Year: ${selectedYear.value} (All months)`
        return `Month: ${selectedMonth.value}, Year: ${selectedYear.value}`
      })

      const exportValidationMessage = computed(() => {
        if (!selectedYear.value) return 'Please select a year to export'
        if (!selectedMonth.value || selectedMonth.value === '')
          return `Exporting all certificates for ${selectedYear.value}`
        return `Exporting certificates for ${selectedMonth.value}/${selectedYear.value}`
      })

      const parseDate = (dateStr: string | null): Date | null => {
        if (!dateStr || dateStr === 'N/A') return null
        const parts = dateStr.split('-')
        if (parts.length !== 3) return null

        const dayStr = parts[0]
        const monthStr = parts[1]
        const yearStr = parts[2]

        if (!dayStr || !monthStr || !yearStr) return null

        const day = parseInt(dayStr, 10)
        const month = parseInt(monthStr, 10) - 1
        const year = parseInt(yearStr, 10)
        return new Date(year, month, day)
      }

      const getSuspensionStatus = (expiryDate: string | null) => {
        const expireDate = parseDate(expiryDate)
        if (!expireDate) {
          return {
            status: 'No Date',
            severity: 'info',
            daysText: 'N/A'
          }
        }

        const today = new Date()
        const timeDifference = expireDate.getTime() - today.getTime()
        const daysDifference = Math.floor(
          timeDifference / (1000 * 60 * 60 * 24)
        )

        if (daysDifference > 30) {
          return {
            status: 'Valid',
            severity: 'success',
            daysText: `${daysDifference} days left`
          }
        } else if (daysDifference > 0) {
          return {
            status: 'Expiring Soon',
            severity: 'warning',
            daysText: `${daysDifference} days left`
          }
        } else if (daysDifference === 0) {
          return {
            status: 'Expires Today',
            severity: 'warning',
            daysText: 'Today'
          }
        } else if (daysDifference >= -30) {
          return {
            status: 'Recently Expired',
            severity: 'danger',
            daysText: `${Math.abs(daysDifference)} days ago`
          }
        } else {
          return {
            status: 'Long Expired',
            severity: 'danger',
            daysText: `${Math.abs(daysDifference)} days ago`
          }
        }
      }

      const formatDate = (dateString: string | null) => {
        if (!dateString) return 'N/A'
        return dateString
      }

      const getDaysUntilExpiry = (expiryDate: string | null) => {
        const expireDate = parseDate(expiryDate)
        if (!expireDate) return 'No expiry date'

        const today = new Date()
        const timeDifference = expireDate.getTime() - today.getTime()
        const daysDifference = Math.floor(
          timeDifference / (1000 * 60 * 60 * 24)
        )

        if (daysDifference > 0) {
          return `${daysDifference} days left`
        } else if (daysDifference === 0) {
          return 'Expires today'
        } else {
          return `${Math.abs(daysDifference)} days overdue`
        }
      }

      const getPriorityColor = (expiryDate: string | null) => {
        const expireDate = parseDate(expiryDate)
        if (!expireDate) return 'bg-gray-400'

        const today = new Date()
        const timeDifference = expireDate.getTime() - today.getTime()
        const daysDifference = Math.floor(
          timeDifference / (1000 * 60 * 60 * 24)
        )

        if (daysDifference > 30) return 'bg-green-500'
        if (daysDifference > 7) return 'bg-yellow-500'
        if (daysDifference > 0) return 'bg-orange-500'
        if (daysDifference >= -7) return 'bg-red-500'
        return 'bg-red-700'
      }

      const getPriorityLevel = (expiryDate: string | null) => {
        const expireDate = parseDate(expiryDate)
        if (!expireDate) return 'N/A'

        const today = new Date()
        const timeDifference = expireDate.getTime() - today.getTime()
        const daysDifference = Math.floor(
          timeDifference / (1000 * 60 * 60 * 24)
        )

        if (daysDifference > 30) return 'Low'
        if (daysDifference > 7) return 'Medium'
        if (daysDifference > 0) return 'High'
        if (daysDifference >= -7) return 'Critical'
        return 'Urgent'
      }

      const clearAllFilters = () => {
        globalFilterValue.value = ''
        selectedMonth.value = new Date().toISOString().slice(5, 7)
        selectedYear.value = new Date().getFullYear()
        selectedPeriod.value = 'currentMonth'
      }

      const onPeriodChange = async (period: TimePeriod) => {
        selectedPeriod.value = period
        await updateRouteWithFilters()
      }

      const onMonthChangeFromPeriod = (month: string) => {
        selectedMonth.value = month
        updateRouteWithFilters()
      }

      const exportExcelWithFilters = async () => {
        try {
          if (!selectedYear.value) {
            showToast.value = true
            message.value = 'Please select a year to export'
            status.value = 'error'
            setTimeout(() => {
              showToast.value = false
            }, 3000)
            return
          }

          showExportConfirm.value = true
          return
        } catch (error) {
          showToast.value = true
          message.value =
            'Failed to validate export parameters. Please try again.'
          status.value = 'error'
          setTimeout(() => {
            showToast.value = false
          }, 3000)
        }
      }

      const confirmExport = async () => {
        try {
          showExportConfirm.value = false

          isLoading.value = true

          const exportParams = {
            timePeriod: selectedPeriod.value,
            selectByMonth: selectedMonth.value || '',
            selectByYear: selectedYear.value?.toString() || '',
            InputSearch: globalFilterValue.value || '',
            format: 'excel'
          }

          const response = await exportSuspendedCertificatesExcel(exportParams)

          if (response && response.status === 200) {
            const blob = response.data
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.style.display = 'none'
            a.href = url

            const contentDisposition = response.headers['content-disposition']
            let filename = 'Suspended_Certificates.xlsx'

            if (contentDisposition) {
              const filenameMatch = contentDisposition.match(/filename="(.+)"/)
              if (filenameMatch && filenameMatch[1]) {
                filename = decodeURIComponent(filenameMatch[1])
              }
            }

            a.download = filename
            document.body.appendChild(a)
            a.click()

            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)

            showToast.value = true
            message.value = 'Excel export downloaded successfully!'
            status.value = 'success'

            setTimeout(() => {
              showToast.value = false
            }, 3000)
          } else {
            throw new Error('Export failed')
          }
        } catch (error) {
          showToast.value = true
          message.value = 'Failed to export Excel. Please try again.'
          status.value = 'error'

          setTimeout(() => {
            showToast.value = false
          }, 3000)
        } finally {
          isLoading.value = false
        }
      }

      return {
        globalFilterValue,
        selectedMonth,
        selectedYear,
        selectedPeriod,

        showToast,
        status,
        message,
        showExportConfirm,
        showMonthYearFilters,
        isLoading,
        localCertificates,
        filteredCertificates,

        canExport,
        exportButtonText,
        filterStatusText,
        exportValidationMessage,

        getSuspensionStatus,
        formatDate,
        getDaysUntilExpiry,
        getPriorityColor,
        getPriorityLevel,
        clearAllFilters,

        onPeriodChange,
        onMonthChangeFromPeriod,

        fetchInitialCertificates,
        updateRouteWithFilters,
        exportExcelWithFilters,
        confirmExport
      }
    }
  })
</script>

<template>
  <toast v-if="showToast" closable :type="status" :message="message" />

  <div class="mb-6 p-4 bg-white rounded-lg shadow-sm border">
    <div class="flex justify-between items-center">
      <div class="flex items-center">
        <TimePeriodSelector
          v-model="selectedPeriod"
          :loading="isLoading"
          @period-change="onPeriodChange"
          @month-change="onMonthChangeFromPeriod"
        />

        <Button
          @click="showMonthYearFilters = !showMonthYearFilters"
          severity="secondary"
          outlined
          size="small"
          :disabled="isLoading"
          class="ml-4"
        >
          <Icon
            :icon="showMonthYearFilters ? 'tabler:filter-off' : 'tabler:filter'"
            class="mr-2"
          />
          {{ showMonthYearFilters ? 'Hide Filters' : 'Show Filters' }}
        </Button>

        <MonthYearFilters
          v-model:selected-year="selectedYear"
          v-model:selected-month="selectedMonth"
          :show-filters="showMonthYearFilters"
          :loading="isLoading"
        />
      </div>

      <div class="flex items-center gap-3">
        <div
          class="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border"
        >
          <Icon icon="tabler:filter" class="text-gray-500" />
          <span class="text-sm text-gray-600">
            {{ filterStatusText }}
          </span>
        </div>

        <Button
          @click="exportExcelWithFilters"
          severity="success"
          outlined
          :disabled="!canExport"
          class="h-10"
        >
          <Icon icon="tabler:file-export" class="mr-2" />
          {{ exportButtonText }}
        </Button>
      </div>
    </div>
  </div>

  <no-data
    v-if="
      (!filteredCertificates || filteredCertificates.length === 0) && !isLoading
    "
  />

  <div
    v-if="
      (filteredCertificates && filteredCertificates.length > 0) || isLoading
    "
    class="bg-white rounded-lg shadow-sm border relative"
  >
    <div
      v-if="isLoading"
      class="absolute inset-0 bg-white flex items-center justify-center z-10"
    >
      <div class="text-center">
        <div class="inline-block animate-spin text-4xl text-blue-600 mb-2">
          ⟳
        </div>
        <div class="text-gray-600 font-medium">Loading certificates...</div>
      </div>
    </div>

    <SummaryRow :certificates="filteredCertificates" :loading="isLoading" />

    <div
      v-if="isLoading && filteredCertificates.length === 0"
      class="p-4 bg-gray-50 border-b border-gray-200"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-6">
          <div class="text-sm">
            <span class="font-medium text-gray-900">Total Certificates:</span>
            <span class="ml-2 text-lg font-bold text-gray-400">...</span>
          </div>
          <div class="text-sm">
            <span class="font-medium text-gray-900">Suspended:</span>
            <span class="ml-2 text-lg font-bold text-gray-400">...</span>
          </div>
          <div class="text-sm">
            <span class="font-medium text-gray-900">Expiring Soon:</span>
            <span class="ml-2 text-lg font-bold text-gray-400">...</span>
          </div>
        </div>
        <div class="text-xs text-gray-500">Last updated: Updating...</div>
      </div>
    </div>

    <DataTable
      :value="filteredCertificates"
      :paginator="false"
      :rows="10"
      striped-rows
      hover
      class="p-datatable-sm"
    >
      <template #empty>
        <div v-if="isLoading" class="p-4">
          <div class="space-y-4">
            <div
              v-for="i in 5"
              :key="`skeleton-${i}`"
              class="flex items-center space-x-4 animate-pulse"
            >
              <div class="h-4 bg-gray-200 rounded w-24"></div>
              <div class="h-4 bg-gray-200 rounded w-32"></div>
              <div class="h-4 bg-gray-200 rounded w-20"></div>
              <div class="h-4 bg-gray-200 rounded w-16"></div>
              <div class="h-4 bg-gray-200 rounded w-24"></div>
              <div class="h-4 bg-gray-200 rounded w-20"></div>
              <div class="h-4 bg-gray-200 rounded w-28"></div>
              <div class="h-4 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
        </div>
        <div v-else class="p-4 text-center">
          <div class="text-lg font-medium text-gray-900">
            No certificates found
          </div>
        </div>
      </template>

      <Column field="certificateNumber" header="Number" sortable> </Column>

      <Column field="company" header="Company" sortable> </Column>

      <Column field="status" header="Status" sortable class="w-32">
        <template #body="{ data }">
          <div class="flex flex-col gap-1">
            <Badge
              :value="getSuspensionStatus(data.expiryDate).status"
              :severity="getSuspensionStatus(data.expiryDate).severity"
              class="w-full text-center"
            />
            <span class="text-xs text-gray-600 text-center">
              {{ getSuspensionStatus(data.expiryDate).daysText }}
            </span>
          </div>
        </template>
      </Column>

      <Column field="priority" header="Priority" sortable class="w-24">
        <template #body="{ data }">
          <div class="flex items-center justify-center">
            <div
              class="w-3 h-3 rounded-full"
              :class="getPriorityColor(data.expiryDate)"
            ></div>
            <span class="ml-2 text-xs font-medium">{{
              getPriorityLevel(data.expiryDate)
            }}</span>
          </div>
        </template>
      </Column>

      <Column field="registrationDate" header="Registration Date" sortable>
        <template #body="{ data }">
          {{ formatDate(data.registrationDate) }}
        </template>
      </Column>

      <Column field="expiryDate" header="Expiry Date" sortable>
        <template #body="{ data }">
          <div class="flex flex-col gap-1">
            <div class="text-sm font-medium">
              {{ formatDate(data.expiryDate) }}
            </div>
            <div class="text-xs text-gray-600">
              {{ getDaysUntilExpiry(data.expiryDate) }}
            </div>
          </div>
        </template>
      </Column>

      <Column field="scope" header="Scope" sortable>
        <template #body="{ data }">
          <div v-html="data.scope"></div>
        </template>
      </Column>

      <Column field="scheme" header="Scheme" sortable> </Column>
    </DataTable>
  </div>

  <Dialog
    v-model:visible="showExportConfirm"
    modal
    header="Confirm Export"
    class="w-96"
  >
    <div class="p-4">
      <p class="mb-4 text-gray-700">{{ exportValidationMessage }}</p>

      <div class="bg-blue-50 p-3 rounded-lg border border-blue-200">
        <div class="flex items-center gap-2 text-blue-800 mb-2">
          <Icon icon="tabler:info-circle" />
          <span class="text-sm font-medium">Export Details:</span>
        </div>
        <ul class="text-sm text-blue-700 space-y-1">
          <li>
            • Year: <strong>{{ selectedYear }}</strong>
          </li>
          <li v-if="selectedMonth && selectedMonth !== ''">
            • Month: <strong>{{ selectedMonth }}</strong>
          </li>
          <li v-else>• Month: <strong>All months</strong></li>
          <li>
            • Time Period: <strong>{{ selectedPeriod }}</strong>
          </li>
          <li v-if="globalFilterValue">
            • Search: <strong>{{ globalFilterValue }}</strong>
          </li>
        </ul>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <Button
          @click="showExportConfirm = false"
          severity="secondary"
          outlined
        >
          Cancel
        </Button>
        <Button @click="confirmExport" severity="success">
          <Icon icon="tabler:file-export" class="mr-2" />
          Confirm Export
        </Button>
      </div>
    </template>
  </Dialog>
</template>
