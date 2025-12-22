<script setup lang="ts">
import { Icon } from '@iconify/vue'

interface Props {
  label: string
  url?: string
  isIcon?: string
  iconBack?: boolean
  iconNext?: boolean
  isUrl?: boolean
  isLoading?: boolean
  disabled?: boolean
  cssWrapper?: string
  typeBtn?: 'button' | 'submit' | 'reset'
}

const props = withDefaults(defineProps<Props>(), {
  label: 'Label',
  url: '#',
  isIcon: undefined,
  isUrl: false,
  iconBack: false,
  iconNext: true,
  isLoading: false,
  disabled: false,
  typeBtn: 'button',
  cssWrapper: 'bg-primary text-white hover:bg-opacity-90'
})

const emit = defineEmits<{
  (e: 'click', event: Event): void
}>()

const handleClick = (event: Event) => {
  if (!props.isUrl && props.typeBtn === 'button') {
    event.preventDefault()
  }

  if (!props.disabled && !props.isLoading) {
    emit('click', event)
  }
}
</script>

<template>
  <component
    :is="props.isUrl ? 'NuxtLink' : 'button'"
    :to="props.isUrl ? props.url : undefined"
    :type="!props.isUrl ? props.typeBtn : undefined"
    :disabled="!props.isUrl ? (props.disabled || props.isLoading) : undefined"
    :class="[
      props.cssWrapper,
      'flex flex-row gap-2 items-center justify-center px-4 py-2.5 rounded-lg transition-all duration-200 font-medium shadow-sm',
      (disabled || isLoading)
        ? 'opacity-60 cursor-not-allowed'
        : 'active:scale-95 hover:shadow-md'
    ]"
    @click="handleClick"
  >
    <Icon 
      v-if="props.iconBack" 
      icon="fontisto:arrow-left-l" 
      width="14" 
      height="14"
      class="transition-transform group-hover:-translate-x-0.5" 
    />
    
    <Icon 
      v-if="isLoading" 
      icon="svg-spinners:ring-resize" 
      width="20" 
      height="20" 
    />
    
    <span v-else>{{ props.label }}</span>
    
    <Icon 
      v-if="props.iconNext && !isLoading" 
      :icon="props.isIcon || 'fontisto:arrow-right-l'" 
      width="14" 
      height="14"
      class="transition-transform group-hover:translate-x-0.5" 
    />
  </component>
</template>