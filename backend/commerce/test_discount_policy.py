from django.test import SimpleTestCase
from .discount_policy import maximum_discount_toman, qualifies_for_discount_unlock


class CoinDiscountPolicyTests(SimpleTestCase):
    def test_owner_examples(self):
        self.assertEqual(maximum_discount_toman(amount_toman=1_000_000, available_coins=320_000, unlocked=True), 100_000)
        self.assertEqual(maximum_discount_toman(amount_toman=100_000, available_coins=320_000, unlocked=True), 10_000)
        self.assertEqual(320_000 - maximum_discount_toman(amount_toman=1_000_000, available_coins=320_000, unlocked=True), 220_000)

    def test_unlock_threshold_and_no_discount(self):
        self.assertFalse(qualifies_for_discount_unlock(amount_toman=199_999, discount_toman=0))
        self.assertTrue(qualifies_for_discount_unlock(amount_toman=200_000, discount_toman=0))
        self.assertFalse(qualifies_for_discount_unlock(amount_toman=200_000, discount_toman=1))

    def test_locked_balance_and_rounding(self):
        self.assertEqual(maximum_discount_toman(amount_toman=1_000_000, available_coins=320_000, unlocked=False), 0)
        self.assertEqual(maximum_discount_toman(amount_toman=100_000, available_coins=2_000, unlocked=True), 2_000)
        self.assertEqual(maximum_discount_toman(amount_toman=109, available_coins=100, unlocked=True), 10)

    def test_approved_plan_caps(self):
        self.assertEqual(maximum_discount_toman(amount_toman=1_000_000, available_coins=320_000, unlocked=True, cap_percent=5), 50_000)
        self.assertEqual(maximum_discount_toman(amount_toman=1_000_000, available_coins=320_000, unlocked=True, cap_percent=0), 0)
        self.assertEqual(maximum_discount_toman(amount_toman=119, available_coins=320_000, unlocked=True, cap_percent=5), 5)
        for cap in (True, -1, 1, 9, 11):
            with self.assertRaises(ValueError):
                maximum_discount_toman(amount_toman=1_000_000, available_coins=320_000, unlocked=True, cap_percent=cap)

    def test_invalid_amounts_and_boolean_as_amount(self):
        for value in [-1, 1.5, True, "100"]:
            with self.assertRaises(ValueError):
                maximum_discount_toman(amount_toman=value, available_coins=100, unlocked=True)
            with self.assertRaises(ValueError):
                qualifies_for_discount_unlock(amount_toman=value, discount_toman=0)


class DiscountExemptionTests(SimpleTestCase):
    def test_cafe_restaurant_unknown_and_manual_exemption_fail_closed(self):
        from .discount_policy import store_may_offer_coin_discount
        self.assertTrue(store_may_offer_coin_discount(business_type="store", admin_exempt=False))
        for kind in ("unknown", "cafe", "restaurant", "invalid"):
            self.assertFalse(store_may_offer_coin_discount(business_type=kind, admin_exempt=False))
        self.assertFalse(store_may_offer_coin_discount(business_type="store", admin_exempt=True))
