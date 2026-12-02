<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'default' })

const auth = useAuth()

onMounted(async () => {
  if (!auth.user.value) await auth.fetchMe()
  if (auth.user.value?.role === 'DISCIPLINE') {
    await navigateTo('/mobile')
  } else if (auth.user.value?.role === 'TEACHER') {
    await navigateTo('/admin/my-class')
  } else {
    await navigateTo('/admin')
  }
})
</script>

<template>
  <div class="min-h-screen bg-[#ffffff] text-[#111111]">
    <!-- Sticky Navigation Bar -->
    <header class="sticky top-0 z-30 border-b border-[#111111]/8 bg-[#ffffff]/80 backdrop-blur-md">
      <div class="mx-auto flex h-[62px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <div class="flex items-center gap-2.5 rounded-[12px] bg-[#ffffff] py-1.5 pl-1.5 pr-3.5">
          <img src="/logo-circle.png" alt="Nền Nếp" class="h-7 w-7 rounded-full" />
          <span class="text-base font-normal tracking-tight text-[#111111]">Nền Nếp</span>
        </div>

        <nav class="hidden items-center gap-6 text-sm font-normal text-[#6d6c6b] md:flex">
          <a href="#features" class="transition-colors hover:text-[#111111]">Tính năng</a>
          <a href="#workflow" class="transition-colors hover:text-[#111111]">Quy trình</a>
          <NuxtLink to="/mobile/scan" class="transition-colors hover:text-[#111111]">Quét QR</NuxtLink>
        </nav>

        <div class="flex items-center gap-2">
          <NuxtLink v-if="auth.user.value" :to="dashboardPath">
            <button
              class="inline-flex items-center gap-2 rounded-[8px] bg-[#111111] px-4 py-2.5 text-sm font-normal text-[#ffffff] transition-opacity hover:opacity-90"
            >
              Vào hệ thống <ArrowRight class="h-4 w-4" />
            </button>
          </NuxtLink>
          <template v-else>
            <NuxtLink
              to="/mobile/scan"
              class="rounded-[8px] px-4 py-2.5 text-sm font-normal text-[#111111] transition-colors hover:bg-[#ecebea]"
            >
              Quét QR
            </NuxtLink>
            <NuxtLink
              to="/login"
              class="inline-flex items-center gap-1.5 rounded-[8px] bg-[#111111] px-4 py-2.5 text-sm font-normal text-[#ffffff] transition-opacity hover:opacity-90"
            >
              Đăng nhập
            </NuxtLink>
          </template>
        </div>
      </div>
    </header>

    <!-- Hero with React Bits Plasma -->
    <section
      class="relative overflow-hidden px-5 py-24 sm:px-8 sm:py-32"
      style="background: radial-gradient(386.06% 162.79% at 3.76985% -12.1005%, rgba(232, 64, 13, 0.14) 0%, rgba(255, 238, 216, 0.45) 31.14%, rgba(208, 178, 255, 0.28) 81.98%, #ffffff 100%)"
    >
      <div class="pointer-events-none absolute inset-0">
        <Plasma
          color="#e8400d"
          :speed="0.85"
          direction="forward"
          :scale="1.05"
          :twist="1"
          :softness="0.6"
          :shine="1"
          :fade="0.45"
          :opacity="0.32"
          :light-mode="true"
          :mouse-interactive="true"
        />
      </div>

      <div class="relative z-10 mx-auto max-w-[1200px] text-center">
        <span
          class="inline-block rounded-full bg-[#ffffff]/90 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.3px] text-[#10054d]"
        >
          Nền tảng quản lý nề nếp học đường
        </span>

        <h1
          class="mx-auto mt-6 max-w-4xl text-[44px] font-normal leading-[1.05] tracking-[-0.04em] text-[#111111] sm:text-[56px] sm:tracking-[-0.05em]"
        >
          Ghi nhận nhanh, minh bạch từng lớp học.
        </h1>

        <p class="mx-auto mt-6 max-w-xl text-base leading-[1.4] text-[#6d6c6b] sm:text-[20px] sm:tracking-[-0.02em]">
          Quét mã QR thẻ học sinh, tổng hợp vi phạm theo thời gian thực, hỗ trợ giáo viên chủ nhiệm theo dõi lớp và in thẻ hàng loạt.
        </p>

        <div class="mt-10 flex flex-wrap items-center justify-center gap-3">
          <NuxtLink
            :to="auth.user.value ? dashboardPath : '/login'"
            class="inline-flex items-center gap-2 rounded-[8px] bg-[#111111] px-5 py-3 text-base font-normal text-[#ffffff] transition-opacity hover:opacity-90"
          >
            {{ auth.user.value ? 'Mở bảng điều khiển' : 'Bắt đầu ngay' }}
            <ArrowRight class="h-4 w-4" />
          </NuxtLink>
          <NuxtLink
            to="/mobile/scan"
            class="inline-flex items-center gap-2 rounded-[8px] bg-[#ecebea] px-5 py-3 text-base font-normal text-[#111111] transition-colors hover:bg-[#e2e0de]"
          >
            Quét QR nhanh
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Pastel Taxonomy Feature Grid -->
    <section id="features" class="bg-[#f6f5f3] px-5 py-20 sm:px-8 sm:py-28">
      <div class="mx-auto max-w-[1200px]">
        <div class="max-w-2xl">
          <p class="text-[10px] font-medium uppercase tracking-[0.3px] text-[#6d6c6b]">Hệ sinh thái tính năng</p>
          <h2 class="mt-3 text-[36px] font-normal leading-[1.1] tracking-[-0.03em] text-[#111111] sm:text-[44px] sm:tracking-[-0.04em]">
            Mọi công cụ cần thiết cho công tác nề nếp.
          </h2>
        </div>

        <div class="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="rounded-[12px] bg-[#ffd7f0] p-5">
            <QrCode class="h-6 w-6 text-[#111111]" />
            <h3 class="mt-5 text-[22px] font-normal leading-[1.15] tracking-[-0.02em] text-[#111111]">
              Quét QR &amp; Vi phạm khác
            </h3>
            <p class="mt-2.5 text-sm leading-[1.4] text-[#111111]/75">
              Cờ đỏ quét QR ghi nhận nhiều lỗi cùng lúc, nhập vi phạm khác và chỉnh sửa lại sau khi gửi.
            </p>
          </div>

          <div class="rounded-[12px] bg-[#b7efb2] p-5">
            <FileSpreadsheet class="h-6 w-6 text-[#111111]" />
            <h3 class="mt-5 text-[22px] font-normal leading-[1.15] tracking-[-0.02em] text-[#111111]">
              Nhập Excel &amp; File mẫu
            </h3>
            <p class="mt-2.5 text-sm leading-[1.4] text-[#111111]/75">
              Tải file lớp mẫu (.xlsx) và nhập danh sách học sinh trực tiếp từ Excel hoặc CSV.
            </p>
          </div>

          <div class="rounded-[12px] bg-[#ffef99] p-5">
            <Printer class="h-6 w-6 text-[#111111]" />
            <h3 class="mt-5 text-[22px] font-normal leading-[1.15] tracking-[-0.02em] text-[#111111]">
              In thẻ chuẩn A4
            </h3>
            <p class="mt-2.5 text-sm leading-[1.4] text-[#111111]/75">
              Tạo thẻ học sinh và bảng tên kèm mã QR, căn lề chuẩn A4 sẵn sàng in ấn.
            </p>
          </div>

          <div class="rounded-[12px] bg-[#e2ddfd] p-5">
            <ShieldCheck class="h-6 w-6 text-[#111111]" />
            <h3 class="mt-5 text-[22px] font-normal leading-[1.15] tracking-[-0.02em] text-[#111111]">
              GVCN &amp; Audit Log
            </h3>
            <p class="mt-2.5 text-sm leading-[1.4] text-[#111111]/75">
              Giáo viên chủ nhiệm chỉ xem lớp mình phụ trách. Mọi thao tác đều được ghi nhật ký.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Dark Charcoal Section -->
    <section id="workflow" class="bg-[#272625] px-5 py-20 text-[#ffffff] sm:px-8 sm:py-28">
      <div class="mx-auto max-w-[1200px] text-center">
        <p class="text-[10px] font-medium uppercase tracking-[0.3px] text-[#b1b1af]">Sẵn sàng triển khai</p>
        <h2 class="mx-auto mt-3 max-w-2xl text-[36px] font-normal leading-[1.1] tracking-[-0.03em] text-[#ffffff] sm:text-[56px] sm:tracking-[-0.05em]">
          Đơn giản cho cờ đỏ. Rõ ràng cho nhà trường.
        </h2>
        <div class="mt-10 flex justify-center gap-3">
          <NuxtLink
            :to="auth.user.value ? dashboardPath : '/login'"
            class="inline-flex items-center gap-2 rounded-[8px] bg-[#ffffff] px-5 py-3 text-base font-normal text-[#111111] transition-opacity hover:opacity-90"
          >
            Truy cập Nền Nếp <ArrowRight class="h-4 w-4" />
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
