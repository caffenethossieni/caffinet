export function describeAuthError(error) {
  const code = Number(error?.code)
  const type = String(error?.type || '').toLowerCase()
  const message = String(error?.message || '')

  if (type === 'admin_not_configured') {
    return 'دسترسی مدیریت برای این استقرار پیکربندی نشده است.'
  }

  if (type === 'user_email_not_verified') {
    return 'پیش از ورود، نشانی ایمیل مدیر را در Appwrite تأیید کنید.'
  }

  if (type === 'user_signup_disabled') {
    return 'ثبت‌نام با ایمیل و رمز عبور در Appwrite غیرفعال است. حساب مدیر را در Appwrite / Auth / Users بسازید یا روش ورود ایمیل و رمز عبور را فعال کنید.'
  }

  if (type === 'general_unauthorized_scope' || code === 404) {
    return 'Appwrite این درخواست را رد کرد. شناسه پروژه، روش ورود ایمیل و رمز عبور و دامنهٔ میزبان پلتفرم وب را در Appwrite بررسی کنید.'
  }

  if (type === 'user_unauthorized' || code === 403) {
    return 'این حساب Appwrite اجازهٔ ورود به کنسول مدیریت را ندارد.'
  }

  if (type === 'user_already_exists' || code === 409) {
    return 'حساب مدیر Appwrite از پیش با رمز دیگری وجود دارد. آن را در Appwrite / Auth / Users بازنشانی کنید.'
  }

  if (type === 'user_invalid_credentials' || code === 401) {
    return 'نام کاربری یا رمز عبور درست نیست.'
  }

  if (type === 'user_password_reset_required') {
    return 'این حساب Appwrite باید پیش از ورود، رمز عبورش را بازنشانی کند.'
  }

  if (type.includes('password')) {
    return 'Appwrite این رمز را نپذیرفت. دست‌کم ۸ نویسه به کار ببرید و از رمزهای رایج پرهیز کنید.'
  }

  if (code === 429 || type === 'general_rate_limit_exceeded') {
    return 'تلاش‌های ورود بیش از حد بود. کمی صبر کنید و دوباره امتحان کنید.'
  }

  if (/failed to fetch|networkerror|load failed|network request failed/i.test(message)) {
    return 'دسترسی به Appwrite ممکن نشد. اتصال اینترنت و نقطهٔ پایانی را بررسی کنید.'
  }

  return message || 'ورود ناموفق بود. دوباره تلاش کنید.'
}

export function describeError(error) {
  const code = Number(error?.code)
  const message = String(error?.message || '')

  if (code === 401 || code === 403) {
    return 'Appwrite این درخواست را رد کرد. مجوزهای خواندن و ساخت را برای باکت بررسی کنید.'
  }

  if (code === 404) {
    return 'باکت ذخیره‌سازی پیدا نشد. شناسهٔ باکت را در متغیرهای محیطی بررسی کنید.'
  }

  if (code === 413) {
    return 'این فایل از حداکثر حجم مجاز باکت بزرگ‌تر است.'
  }

  if (code === 507) {
    return 'سقف فضای ذخیره‌سازی Appwrite پر شده است.'
  }

  if (/failed to fetch|networkerror|load failed|network request failed/i.test(message)) {
    return 'دسترسی به Appwrite ممکن نشد. اتصال اینترنت و نقطهٔ پایانی را بررسی کنید.'
  }

  return message || 'مشکلی پیش آمد. دوباره تلاش کنید.'
}
