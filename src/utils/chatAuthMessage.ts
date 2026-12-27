type Action = 'signin' | 'signup' | 'verify' | 'resend'

/** Never display raw provider responses, account status or credentials. */
export function chatAuthMessage(action: Action, error: unknown): string {
  const problem = (error ?? {}) as { code?: string; status?: number; name?: string }
  const code = problem.code
  if (problem.status === 429 || code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit')
    return 'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.'
  if (code === 'email_not_confirmed')
    return 'Email belum terverifikasi. Masukkan kode dari email atau pilih Kirim ulang.'
  if (code === 'weak_password')
    return 'Buat password Chat yang lebih kuat, minimal 12 karakter.'
  if (code === 'email_address_invalid' || code === 'email_address_not_authorized')
    return 'Periksa alamat Gmail yang kamu masukkan.'
  if (problem.status === 0 || (problem.name === 'AuthRetryableFetchError' && (problem.status ?? 0) < 1) || problem.name === 'TypeError')
    return 'Koneksi ke layanan Chat terganggu. Periksa koneksi dan coba lagi.'
  if ((problem.status ?? 0) >= 500)
    return action === 'signup' || action === 'resend'
      ? 'Layanan pendaftaran atau pengiriman kode bermasalah. Coba lagi nanti. Tidak perlu mengganti password.'
      : 'Layanan autentikasi Chat sedang bermasalah. Coba lagi nanti.'
  if (action === 'verify') return 'Kode salah atau kedaluwarsa. Periksa kode terbaru atau pilih Kirim ulang.'
  if (action === 'resend') return 'Kode belum dapat dikirim. Tunggu sebentar lalu coba lagi.'
  if (action === 'signin') return 'Gmail atau password Chat tidak cocok. Pastikan pendaftaran dan verifikasi sudah selesai.'
  return 'Pendaftaran belum berhasil. Periksa data atau pilih Sign in jika sudah memiliki akun.'
}
