"""Uncommitted split preview, in IRR. No payment, payout, or discount is made.

The 99%-of-transaction provider split ceiling and fee behavior must be confirmed
for the actual merchant contract before wiring a request to payment creation.
"""
from dataclasses import dataclass


@dataclass(frozen=True)
class SplitQuote:
    gross_irr: int
    discount_irr: int
    payable_irr: int
    platform_irr: int
    seller_before_gateway_fee_irr: int
    gateway_fee_irr: int
    seller_after_gateway_fee_irr: int
    platform_rate_bps: int


def calculate_split_quote(*, gross_toman, discount_toman, gateway_fee_irr, platform_rate_bps=100):
    """Compute seller-funded fee and platform commission after discount.

    Fractional rials in the platform commission are rounded down. Preview
    only; provider verification and a financial ledger are still required.
    """
    if any(type(v) is not int for v in (gross_toman, discount_toman, gateway_fee_irr, platform_rate_bps)):
        raise ValueError('Amounts and rate must be integers')
    if gross_toman <= 0 or not 0 <= discount_toman < gross_toman:
        raise ValueError('Invalid gross or discount')
    if gateway_fee_irr < 0 or not 0 <= platform_rate_bps <= 10000:
        raise ValueError('Invalid fee or rate')
    gross = gross_toman * 10
    discount = discount_toman * 10
    payable = gross - discount
    platform = payable * platform_rate_bps // 10000
    seller_before_fee = payable - platform
    if gateway_fee_irr > seller_before_fee:
        raise ValueError('Gateway fee exceeds seller share')
    return SplitQuote(gross, discount, payable, platform, seller_before_fee,
                      gateway_fee_irr, seller_before_fee - gateway_fee_irr,
                      platform_rate_bps)
