import type { ServiceCategory } from "./services"

// Deposit amounts by service category (in CAD dollars)
// Based on the official LiiNKEAHAiiR price list
export const categoryDeposits: Record<ServiceCategory, number> = {
  "dreads": 40,
  "start-dreads": 30,
  "natural": 30,
  "color": 50,
  "extensions-braids": 40,
  "extensions-leaveout": 40,
  "lavage": 30,            // fallback; each lavage service carries its own depositAmount
}

/**
 * Get the deposit amount for a service.
 * Priority: service.depositAmount (if set) > category default.
 * Returns amount in CAD dollars.
 */
export function getDepositAmount(category: ServiceCategory, serviceDeposit?: number): number {
  if (serviceDeposit && serviceDeposit > 0) {
    return serviceDeposit
  }
  return categoryDeposits[category] ?? 30
}

/**
 * Get the deposit amount in cents for Stripe.
 */
export function getDepositAmountInCents(category: ServiceCategory, serviceDeposit?: number): number {
  return getDepositAmount(category, serviceDeposit) * 100
}
