import { driver, type DriveStep } from 'driver.js'
import 'driver.js/dist/driver.css'

export type TourMode = 'admin' | 'mobile'

type RouteStep = DriveStep & { route?: string }

const ADMIN_STEPS: RouteStep[] = [
  {
    route: '/admin',
    element: '[data-tour="admin-nav"]',
    popover: {
      title: '1. Thanh điều hướng Nền Nếp',
      description: 'Chuyển nhanh giữa Tổng quan, Lớp học, Học sinh, Vi phạm, Loại vi phạm, Xếp hạng, Tài khoản và Nhật ký.',
      side: 'right',
      align: 'start',
    },
  },
  {
    route: '/admin',
    element: '[data-tour="admin-main"]',
    popover: {
      title: '2. Tổng quan & Thống kê nhanh',
      description: 'Theo dõi tổng số vi phạm, học sinh, lớp dẫn đầu và biểu đồ xu hướng nề nếp toàn trường theo tuần/tháng.',
      side: 'top',
      align: 'center',
    },
  },
  {
    route: '/admin/classes',
    element: '[data-tour="admin-main"]',
    popover: {
      title: '3. Quản lý Lớp học & GVCN',
      description: 'Tạo lớp, gán Giáo viên chủ nhiệm (GVCN) để GVCN chỉ xem được dữ liệu lớp mình nhưng vẫn theo dõi xếp hạng toàn trường.',
      side: 'top',
      align: 'center',
    },
  },
  {
    route: '/admin/students',
    element: '[data-tour="admin-main"]',
    popover: {
      title: '4. Học sinh, File mẫu & Nhập Excel',
      description: 'Tải file lớp mẫu (.xlsx), nhập danh sách học sinh hàng loạt từ Excel/CSV và in thẻ QR cá nhân cho từng học sinh.',
      side: 'top',
      align: 'center',
    },
  },
  {
    route: '/admin/violations',
    element: '[data-tour="admin-main"]',
    popover: {
      title: '5. Ghi nhận & Chỉnh sửa vi phạm',
      description: 'Admin có thể nhập tên hoặc quét mã QR để ghi vi phạm như Cờ đỏ, lọc theo lớp/tuần và bấm Sửa để chỉnh lại lỗi, tên hoặc điểm.',
      side: 'top',
      align: 'center',
    },
  },
  {
    route: '/admin/rankings',
    element: '[data-tour="admin-main"]',
    popover: {
      title: '6. Tuần học, Sổ đầu bài & Xếp hạng',
      description: 'Quản lý Tuần học (Tuần 1, 2, 3...), nhập Sổ đầu bài (hỗ trợ file edu.vn) & điểm cộng để xếp hạng lớp trên thang điểm 100.',
      side: 'top',
      align: 'center',
    },
  },
  {
    route: '/admin/logs',
    element: '[data-tour="admin-main"]',
    popover: {
      title: '7. Nhật ký hệ thống (Audit)',
      description: 'Mọi thao tác thêm, sửa, xóa vi phạm hay nhập dữ liệu đều được ghi lại minh bạch kèm thời gian và người thực hiện.',
      side: 'top',
      align: 'center',
    },
  },
]

const MOBILE_STEPS: RouteStep[] = [
  {
    route: '/mobile',
    element: '[data-tour="mobile-main"]',
    popover: {
      title: '1. Trang chủ Cờ đỏ',
      description: 'Xem nhanh thống kê ca trực hôm nay, chuyển nhanh sang Quét QR/Tìm tên hoặc xem Lịch sử ghi nhận.',
      side: 'bottom',
      align: 'center',
    },
  },
  {
    route: '/mobile/scan',
    element: '[data-tour="mobile-main"]',
    popover: {
      title: '2. Quét QR hoặc Tìm tên học sinh',
      description: 'Quét thẻ QR bằng camera hoặc tìm kiếm tên học sinh trực tiếp. Hỗ trợ tích chọn NHIỀU vi phạm cùng lúc cho 1 học sinh.',
      side: 'bottom',
      align: 'center',
    },
  },
  {
    route: '/mobile/scan',
    element: '[data-tour="mobile-main"]',
    popover: {
      title: '3. Vi phạm khác (nhập tay)',
      description: 'Nếu lỗi không có trong danh sách sẵn, hãy chọn "Vi phạm khác" để nhập tên lỗi, điểm trừ và ghi chú cụ thể.',
      side: 'bottom',
      align: 'center',
    },
  },
  {
    route: '/mobile/history',
    element: '[data-tour="mobile-main"]',
    popover: {
      title: '4. Lịch sử theo Tuần/Tháng & Chỉnh sửa',
      description: 'Lọc lịch sử theo Tuần hoặc Tháng. Nếu ghi nhầm, bạn có thể bấm Sửa (đổi lỗi, đổi học sinh) hoặc Xóa bản ghi.',
      side: 'bottom',
      align: 'center',
    },
  },
]

export function useOnboardingTour(mode: TourMode) {
  const router = useRouter()
  const route = useRoute()
  const storageKey = `nenepos_tour_done_${mode}`

  function startTour() {
    if (typeof window === 'undefined') return
    const steps = mode === 'mobile' ? MOBILE_STEPS : ADMIN_STEPS

    const goToStep = async (index: number, move: () => void) => {
      const target = steps[index]
      if (target?.route && route.path !== target.route) {
        await router.push(target.route)
        setTimeout(move, 220)
      } else {
        move()
      }
    }

    const instance = driver({
      showProgress: true,
      progressText: '{{current}} / {{total}}',
      nextBtnText: 'Tiếp',
      prevBtnText: 'Trước',
      doneBtnText: 'Hoàn tất',
      allowClose: true,
      smoothScroll: true,
      overlayColor: '#1d1d1f',
      overlayOpacity: 0.45,
      stagePadding: 6,
      stageRadius: 12,
      popoverClass: 'nenepos-tour-popover',
      steps,
      onNextClick: (_el, _step, opts) => {
        const nextIdx = (opts.state.activeIndex ?? 0) + 1
        if (nextIdx >= steps.length) {
          instance.destroy()
          return
        }
        goToStep(nextIdx, () => instance.moveNext())
      },
      onPrevClick: (_el, _step, opts) => {
        const prevIdx = (opts.state.activeIndex ?? 0) - 1
        if (prevIdx < 0) return
        goToStep(prevIdx, () => instance.movePrevious())
      },
      onDestroyed: () => {
        localStorage.setItem(storageKey, '1')
      },
    })

    goToStep(0, () => instance.drive())
  }

  onMounted(() => {
    if (typeof window !== 'undefined' && !localStorage.getItem(storageKey)) {
      setTimeout(() => startTour(), 400)
    }
  })

  return { startTour }
}
