import assert from 'node:assert/strict'
import test from 'node:test'

import { demoEntryCount, getDemoEntries } from './demo-entries.ts'

test('загружает последовательные порции без пропусков и повторений', () => {
  const first = getDemoEntries('2025-01-31', 0, 15)
  const second = getDemoEntries('2025-01-31', 15, 15)
  const last = getDemoEntries('2025-01-31', 195, 15)
  assert.equal(first.length, 15)
  assert.equal(second.length, 15)
  assert.equal(last.length, 5)
  assert.equal(last.at(-1).id, `2025-01-31-${demoEntryCount - 1}`)
  assert.equal(new Set([...first, ...second, ...last].map((entry) => entry.id)).size, 35)
  assert.deepEqual(getDemoEntries('2025-01-31', demoEntryCount, 15), [])
})
