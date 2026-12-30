import test from 'node:test'
import assert from 'node:assert/strict'
import { isAdminEmail } from '../src/lib/adminEmails.js'

test('company emails are admins, lookalikes are not', () => {
  for (const ok of ['kitchen@garamdibba.com', ' Kitchen@GaramDibba.COM ']) assert.equal(isAdminEmail(ok, ''), true, ok)
  for (const bad of ['a@gmail.com', 'a@evil-garamdibba.com', 'a@garamdibba.com.evil.com', 'a@x.garamdibba.com', 'a@garamdibba.com@evil.com', 'x@evil.com@garamdibba.com', '@garamdibba.com', 'garamdibba.com', '', null, undefined])
    assert.equal(isAdminEmail(bad, ''), false, String(bad))
})

test('extra admin addresses still work, exact match only', () => {
  assert.equal(isAdminEmail('owner@example.com', 'x@y.com, Owner@Example.com'), true)
  assert.equal(isAdminEmail('owner2@example.com', 'owner@example.com,'), false)
  assert.equal(isAdminEmail('', ','), false)
})
