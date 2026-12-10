export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner" dir="rtl" lang="fa">
        <p className="footer-credit">
          توسعه داده شده توسط:{' '}
          <span className="footer-credit-name">ابوالفضل مشهدی</span>
        </p>

        <div className="footer-contact">
          <span>به نسخه اختصاصی خودتان نیاز دارید؟ با ما در ارتباط باشید:</span>

          <a
            className="button"
            href="mailto:abolfazlmashhadi93@gmail.com"
            dir="ltr"
            aria-label="ارسال ایمیل به توسعه‌دهنده"
          >
            <span>ارسال ایمیل</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  )
}