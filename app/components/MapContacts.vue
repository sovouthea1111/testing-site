<script setup lang="ts">
// MapContacts component with Google Maps iframe
</script>

<template>
  <div class="bg-primary">
    <Container>
      <Heading2 class="mb-4 text-white"><slot>Contacts</slot></Heading2>
      <div class="flex flex-col sm:flex-row gap-8 md:gap-12">
        <div class="w-full sm:flex-1" style="min-height: 400px;">
          <ClientOnly>
            <iframe
              class="w-full h-full min-h-[400px]"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3908.93843206221!2d104.86697987412057!3d11.556271488643965!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310951c2006c9165%3A0x59e290e3f72ee0df!2sVe%20Cambodia!5e0!3m2!1sen!2skh!4v1696214539355!5m2!1sen!2skh"
              width="100%"
              height="500"
              style="border: 0; min-height: 400px;"
              allowfullscreen
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
            ></iframe>
            <template #fallback>
              <div class="w-full h-full min-h-[400px] bg-gray-200 flex items-center justify-center">
                <p class="text-gray-500">Loading map...</p>
              </div>
            </template>
          </ClientOnly>
        </div>
        <div
          class="flex justify-between sm:flex-col sm:justify-start sm:min-w-fit sm:gap-8 text-white"
        >
          <div class="flex flex-col gap-2 break-all mr-8">
            <Paragraph>No 18E0, St.K4B Phumi,</Paragraph>
            <Paragraph>Trung Morn St,</Paragraph>
            <Paragraph>Phnom Penh,</Paragraph>
            <Paragraph>Cambodia</Paragraph>
          </div>
          <div class="flex flex-col gap-2 break-all">
            <Paragraph>inquiry@acmcertindochina.com</Paragraph>
            <Paragraph>+885 23 6730 888</Paragraph>
            <Paragraph>www.acmcert.com</Paragraph>
            <Paragraph>www.acmcertindochina.com</Paragraph>
          </div>
        </div>
      </div>
    </Container>
  </div>
</template>

