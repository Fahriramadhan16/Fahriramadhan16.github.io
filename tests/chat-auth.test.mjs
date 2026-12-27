import test from 'node:test'
import assert from 'node:assert/strict'
import { chatAuthMessage as message } from '../src/utils/chatAuthMessage.ts'

test('signup and resend report service failure without raw server details', () => {
  for (const action of ['signup', 'resend']) {
    const text = message(action, {status: 500, code:'unexpected_failure', message:'INTERNAL_ONLY'})
    assert.match(text, /pengiriman kode/)
    assert.ok(!text.includes('INTERNAL_ONLY'))
  }
})

test('sign-in distinguishes verification, invalid credentials and network errors', () => {
  assert.match(message('signin', {code:'email_not_confirmed'}), /Kirim ulang/)
  assert.match(message('signin', {code:'invalid_credentials'}), /pendaftaran/)
  assert.match(message('signin', {status:0}), /Koneksi/)
  assert.match(message('signin', {status:503}), /layanan/i)
})

test('OTP failure and throttling give distinct next steps', () => {
  assert.match(message('verify', {code:'otp_expired'}), /kedaluwarsa/)
  assert.match(message('resend', {status:429}), /Tunggu/)
  assert.match(message('signup', {code:'weak_password'}), /12/)
})
