from unittest.mock import patch

from django.test import TestCase, override_settings

from accounts.models import User
from businesses.models import Business
from subscriptions.models import (
    SubscriptionEntitlement,
    SubscriptionProduct,
    SubscriptionPurchase,
)

from .gateways.zarinpal import ZarinPalGateway
from .models import Transaction


class PaymentTests(TestCase):
    def setUp(self):
        user = User.objects.create_user(email="owner@example.com")
        business = Business.objects.create(owner=user, name="Cafe", slug="cafe")
        product = SubscriptionProduct.objects.get(slug="basic")
        self.purchase = SubscriptionPurchase.objects.create(
            user=user,
            business=business,
            product=product,
            price_toman=product.price_toman,
        )
        self.payment = Transaction.objects.create(
            purchase=self.purchase,
            amount_toman=product.price_toman,
            authority="test-authority",
        )

    @patch("payments.views.ZarinPalGateway")
    def test_callback_is_idempotent(self, gateway):
        gateway.return_value.verify_payment.return_value = {"ref_id": "123", "payload": {}}
        url = "/api/payments/zarinpal/callback/?Authority=test-authority&Status=OK"
        self.assertEqual(self.client.get(url).status_code, 200)
        self.purchase.refresh_from_db()
        self.assertEqual(self.purchase.status, SubscriptionPurchase.Status.PAID)
        entitlement = SubscriptionEntitlement.objects.get(purchase=self.purchase)
        expires = entitlement.ends_at
        self.assertEqual(self.client.get(url).status_code, 200)
        entitlement.refresh_from_db()
        self.assertEqual(entitlement.ends_at, expires)
        self.assertEqual(
            SubscriptionEntitlement.objects.filter(purchase=self.purchase).count(), 1
        )
        self.assertEqual(gateway.return_value.verify_payment.call_count, 1)

    @override_settings(ZARINPAL_MERCHANT_ID="test-merchant")
    @patch("payments.gateways.zarinpal.requests.post")
    def test_toman_converted_to_rial(self, post):
        post.return_value.json.return_value = {"data": {"code": 100, "authority": "abc"}}
        ZarinPalGateway().create_payment(self.payment)
        self.assertEqual(post.call_args.kwargs["json"]["amount"], self.payment.amount_toman * 10)

    @patch("payments.views.ZarinPalGateway")
    def test_untrusted_nok_cannot_cancel_later_valid_payment(self, gateway):
        gateway.return_value.verify_payment.return_value = {"ref_id": "123", "payload": {}}
        base = "/api/payments/zarinpal/callback/?Authority=test-authority&Status="
        self.assertEqual(self.client.get(base + "NOK").status_code, 400)
        self.payment.refresh_from_db()
        self.purchase.refresh_from_db()
        self.assertEqual(self.payment.status, Transaction.Status.INITIATED)
        self.assertEqual(self.purchase.status, SubscriptionPurchase.Status.PENDING)
        self.assertEqual(self.client.get(base + "OK").status_code, 200)
        self.purchase.refresh_from_db()
        self.assertEqual(self.purchase.status, SubscriptionPurchase.Status.PAID)
        self.assertEqual(SubscriptionEntitlement.objects.filter(purchase=self.purchase).count(), 1)

    @override_settings(ZARINPAL_MERCHANT_ID="test-merchant")
    @patch("payments.gateways.zarinpal.requests.post")
    def test_official_fee_estimate_is_read_only_and_in_rial(self, post):
        post.return_value.json.return_value = {"data": {"code": 100, "amount": 100000,
                                                         "fee": 4200, "fee_type": "Merchant"}}
        self.assertEqual(ZarinPalGateway().estimate_fee_irr(100000), 4200)
        self.assertIn("/payment/feeCalculation.json", post.call_args.args[0])
        self.assertEqual(post.call_args.kwargs["json"]["currency"], "IRR")
        post.return_value.json.return_value["data"]["fee_type"] = "Payer"
        with self.assertRaises(RuntimeError):
            ZarinPalGateway().estimate_fee_irr(100000)

    @override_settings(ZARINPAL_MERCHANT_ID="test-merchant")
    @patch("payments.gateways.zarinpal.requests.post")
    def test_bad_fee_response_is_rejected(self, post):
        for data in [None, {}, {"code": 100, "amount": 100001, "fee": 10, "fee_type": "Merchant"},
                     {"code": 100, "amount": 100000, "fee": True, "fee_type": "Merchant"}]:
            post.return_value.json.return_value = {"data": data}
            with self.assertRaises(RuntimeError):
                ZarinPalGateway().estimate_fee_irr(100000)

    @override_settings(ZARINPAL_MERCHANT_ID="test-merchant", ZARINPAL_SANDBOX=False)
    @patch("payments.gateways.zarinpal.requests.post")
    def test_fee_estimate_uses_official_production_endpoint(self, post):
        post.return_value.json.return_value = {"data": {"code": 100, "amount": 100000,
                                                         "fee": 4200, "fee_type": "Merchant"}}
        ZarinPalGateway().estimate_fee_irr(100000)
        self.assertEqual(post.call_args.args[0],
                         "https://payment.zarinpal.com/pg/v4/payment/feeCalculation.json")
