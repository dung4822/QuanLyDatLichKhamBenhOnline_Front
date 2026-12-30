// Một nguồn duy nhất cho thông tin SEO: App.jsx dùng khi chuyển trang,
// vite.config.js dùng để tạo sẵn file HTML cho từng trang công khai lúc build.
// Đổi tên miền: sửa SITE_URL, index.html, public/robots.txt và public/sitemap.xml (test sẽ báo nếu sót).
export const SITE_URL = 'https://datlichkhambenh.vercel.app'

// Chỉ các trang ở đây được Google lập chỉ mục. Trang khác (đăng nhập, quản trị, cá nhân, 404) là noindex.
export const PUBLIC_PAGES = {
  '/': {
    title: 'MediCare+ | Đặt lịch khám trực tuyến',
    description: 'Tìm bác sĩ theo chuyên khoa, xem giờ khám còn trống và đặt lịch trực tuyến cùng MediCare+.',
  },
  '/doctors': {
    title: 'Tìm bác sĩ theo chuyên khoa và đặt lịch khám | MediCare+',
    description: 'Danh sách bác sĩ theo chuyên khoa trên MediCare+: xem số năm kinh nghiệm, giờ khám còn trống và đặt lịch khám online.',
  },
  '/availability': {
    title: 'Giờ khám còn trống trong 7 ngày tới | MediCare+',
    description: 'Xem khung giờ khám 30 phút còn trống của từng bác sĩ trong 7 ngày tới và đặt lịch khám online trên MediCare+.',
  },
}

// Hai đường dẫn cùng nội dung thì chỉ khai báo một địa chỉ chính.
const ALIASES = { '/specialties': '/doctors' }

export function getSeo(path) {
  const canonicalPath = ALIASES[path] || path
  const page = PUBLIC_PAGES[canonicalPath]
  return page ? { ...page, url: SITE_URL + canonicalPath } : null
}

// Cập nhật thẻ trong <head> khi chuyển trang ở trình duyệt.
export function applySeo(path, fallbackTitle) {
  const seo = getSeo(path)
  document.title = seo?.title || fallbackTitle

  setTag('meta[name="robots"]', 'meta', { name: 'robots', content: seo ? 'index, follow' : 'noindex' })
  if (!seo) {
    document.head.querySelector('link[rel="canonical"]')?.remove()
    return
  }
  setTag('link[rel="canonical"]', 'link', { rel: 'canonical', href: seo.url })
  setTag('meta[name="description"]', 'meta', { name: 'description', content: seo.description })
}

function setTag(selector, tagName, attributes) {
  let tag = document.head.querySelector(selector)
  if (!tag) {
    tag = document.createElement(tagName)
    document.head.append(tag)
  }
  for (const [name, value] of Object.entries(attributes)) tag.setAttribute(name, value)
}

// Lúc build: thay thông tin trang chủ trong index.html bằng thông tin của trang khác.
export function renderSeoHtml(homeHtml, path) {
  const home = getSeo('/')
  const page = getSeo(path)
  return homeHtml
    .replaceAll(home.title, page.title)
    .replaceAll(home.description, page.description)
    .replace(`rel="canonical" href="${home.url}"`, `rel="canonical" href="${page.url}"`)
    .replace(`property="og:url" content="${home.url}"`, `property="og:url" content="${page.url}"`)
}
