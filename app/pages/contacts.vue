<script setup lang="ts">
useHead({
  title: 'Contact Us',
  meta: [
    { name: 'description', content: 'Get in touch with ACM Cert Indochina' }
  ]
})
</script>

<template>
  <div class="min-h-screen">
    
    <Container>
      <Heading1 class="text-secondary mb-4">Contact Us</Heading1>
      <div class="grid grid-cols-1 sm:grid-cols-7 gap-8 md:gap-12">
        <div class="col-span-5">
          <ContactBox />
          <div class="flex flex-col md:mt-7 mt-5 gap-2 md:gap-4">
            <a
              class="underline text-primary transition-all hover:brightness-110 w-fit"
              href="/documents/Complaints-process.pdf"
              target="_blank"
            >
              <Paragraph class="inline">Read our complaints process</Paragraph>
            </a>
            <a
              class="underline text-primary transition-all hover:brightness-110 w-fit"
              href="/documents/client-feedback-form.pdf"
              target="_blank"
            >
              <Paragraph class="inline">Fill in a feedback form</Paragraph>
            </a>
          </div>
        </div>
        <div
          class="hidden sm:flex col-span-2 flex-col gap-2 break-all text-neutral"
        >
          <Paragraph>inquiry@acmcertindochina.com</Paragraph>
          <Paragraph>+885 23 6730 888</Paragraph>
          <Paragraph>www.acmcert.com</Paragraph>
          <Paragraph>www.acmcertindochina.com</Paragraph>
        </div>
      </div>
    </Container>
    <MapContacts> Or Find us Here </MapContacts>
  </div>
</template>

