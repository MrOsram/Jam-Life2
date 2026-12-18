"""Pure calculations for the owner-described coin discount.

Not connected to order, purchase-code or game balance flows.  This module is
not an authorization or a reservation and must not be used to claim that a
seller-funded discount was granted.  Server-side transactional integration,
consent, and the remaining policy choices must be completed separately.
"""

MINIMUM_UNLOCK_PURCHASE_TOMAN = 200_000


def _nonnegative_integer(value: int) -> bool:
    return type(value) is int and value >= 0


def qualifies_for_discount_unlock(*, amount_toman: int, discount_toman: int) -> bool:
    """A completed, verified purchase must separately be checked by the caller."""
    if not _nonnegative_integer(amount_toman) or not _nonnegative_integer(discount_toman):
        raise ValueError("Amounts must be non-negative integer toman")
    return amount_toman >= MINIMUM_UNLOCK_PURCHASE_TOMAN and discount_toman == 0


def maximum_discount_toman(*, amount_toman: int, available_coins: int, unlocked: bool,
                           cap_percent: int = 10) -> int:
    """1 coin = 1 toman; allowed caps are 10% (default), 5% and 0%.

    Toman is integral, so floor the percentage to avoid exceeding the cap.
    Availability and the unlock flag must be read under an appropriate lock
    during a future transactional redemption; this calculation does not do so.
    """
    if not _nonnegative_integer(amount_toman) or not _nonnegative_integer(available_coins):
        raise ValueError("Amount and coins must be non-negative integers")
    if type(unlocked) is not bool:
        raise ValueError("Unlocked must be a boolean")
    if type(cap_percent) is not int or cap_percent not in (0, 5, 10):
        raise ValueError("Discount cap must be 0, 5 or 10 percent")
    return min(available_coins, amount_toman * cap_percent // 100) if unlocked else 0


def store_may_offer_coin_discount(*, business_type: str, admin_exempt: bool) -> bool:
    """Fail closed until a platform admin classifies the business.

    This is policy logic only; redemption is not integrated yet.
    """
    if type(admin_exempt) is not bool:
        raise ValueError("admin_exempt must be boolean")
    return business_type == "store" and not admin_exempt
