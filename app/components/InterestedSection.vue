<script setup lang="ts">
import ContactBox from '~/components/ContactBox.vue'
import Container from '~/components/Container.vue'
import Heading2 from '~/components/typography/Heading2.vue'
import Paragraph from '~/components/typography/Paragraph.vue'
</script>

<template>
  <Container>
    <div class="text-white text-center">
      <Heading2 class="mb-4">Interested ?</Heading2>
      <Paragraph class="mb-12 md:mb-20">
        Contact ACM today and we will start you on the right path to the ISO
        Certification process.
      </Paragraph>
    </div>
    <ContactBox />
  </Container>
</template>

