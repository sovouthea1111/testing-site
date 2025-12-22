<template>
  <div class="relative">
    <Button @click="toggleMenu($event)" icon="pi pi-eye" label="Columns" />
    <Menu ref="menu" :model="menuItems" :popup="true" class="bg-white">
      <template #item="{ item }">
        <div class="flex items-center gap-2 p-2 rounded cursor-pointer text-gray-700 hover:bg-gray-100">
          <i
            :class="[
              'pi',
              model[item.columnName] ? 'pi-check text-green-600' : 'pi-stop text-gray-400'
            ]"
          ></i>
          <span>{{ item.columnName }}</span>
        </div>
      </template>
    </Menu>
  </div>
</template>

<script setup>
  import { ref, computed } from 'vue'
  import Menu from 'primevue/menu'
  import Button from 'primevue/button'

  const menu = ref()
  const model = defineModel()

  const menuItems = computed(() => {
    return Object.keys(model.value).map(columnName => ({
      columnName,
      command: () => toggleColumn(columnName)
    }))
  })

  const toggleMenu = event => {
    menu.value.toggle(event)
  }

  const toggleColumn = columnName => {
    model.value = {
      ...model.value,
      [columnName]: !model.value[columnName]
    }
  }
</script>
