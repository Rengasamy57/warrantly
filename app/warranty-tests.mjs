// Date checks for the warranty maths in src/warranty.ts.
// Run with: node warranty-tests.mjs
import {
  addMonths,
  expiryDate,
  remainingDays,
  remainingText,
  warrantyStatus,
} from './src/warranty.ts'

let passed = 0
let failed = 0

function check(name, actual, expected) {
  if (actual === expected) {
    passed += 1
    console.log(`ok - ${name}`)
  } else {
    failed += 1
    console.log(`FAIL - ${name}: got ${actual}, expected ${expected}`)
  }
}

// Short months and leap years
check('31 Jan 2024 + 1 month ends 29 Feb (leap year)', addMonths('2024-01-31', 1), '2024-02-29')
check('31 Jan 2023 + 1 month ends 28 Feb', addMonths('2023-01-31', 1), '2023-02-28')
check('29 Feb 2024 + 12 months ends 28 Feb 2025', expiryDate('2024-02-29', 12), '2025-02-28')
check('31 Dec 2024 + 2 months ends 28 Feb 2025', addMonths('2024-12-31', 2), '2025-02-28')

// Common warranty lengths
check('12 months', expiryDate('2025-03-15', 12), '2026-03-15')
check('24 months', expiryDate('2025-03-15', 24), '2027-03-15')
check('36 months', expiryDate('2025-03-15', 36), '2028-03-15')

// Days left and status, counted from 20 Dec 2026
check('ends today is 0 days', remainingDays('2026-12-20', '2026-12-20'), 0)
check('ends today is expiring soon', warrantyStatus(0), 'expiring-soon')
check('ended yesterday is -1 day', remainingDays('2026-12-19', '2026-12-20'), -1)
check('ended yesterday is expired', warrantyStatus(-1), 'expired')
check('30 days left', remainingDays('2027-01-19', '2026-12-20'), 30)
check('30 days left is expiring soon', warrantyStatus(30), 'expiring-soon')
check('31 days left', remainingDays('2027-01-20', '2026-12-20'), 31)
check('31 days left is active', warrantyStatus(31), 'active')

// Wording on the card
check('1 day left wording', remainingText(1), '1 day left')
check('ends today wording', remainingText(0), 'Ends today')
check('expired wording', remainingText(-5), 'Expired 5 days ago')

// Bad input gives null, not a wrong date
check('30 Feb does not exist', addMonths('2025-02-30', 12), null)
check('fractional months rejected', addMonths('2025-03-15', 1.5), null)

console.log(`\n${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
