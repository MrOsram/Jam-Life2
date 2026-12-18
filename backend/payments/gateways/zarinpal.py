import requests
from django.conf import settings
from .base import PaymentGateway

class ZarinPalGateway(PaymentGateway):
    def __init__(self):
        self.merchant_id = settings.ZARINPAL_MERCHANT_ID
        if not self.merchant_id:
            raise ValueError("ZARINPAL_MERCHANT_ID is required")
        self.api_base = "https://sandbox.zarinpal.com/pg/v4" if settings.ZARINPAL_SANDBOX else "https://api.zarinpal.com/pg/v4"
        self.start_base = "https://sandbox.zarinpal.com/pg/StartPay/" if settings.ZARINPAL_SANDBOX else "https://www.zarinpal.com/pg/StartPay/"

    def estimate_fee_irr(self, amount_irr):
        """Read-only official feeCalculation; never starts a transaction.

        A Payer configuration is incompatible with the requested seller-funded
        fee. The estimate is not evidence of the eventual fee or settlement.
        """
        if type(amount_irr) is not int or amount_irr <= 1000:
            raise ValueError("Amount must exceed 1000 IRR")
        fee_api_base = self.api_base if settings.ZARINPAL_SANDBOX else "https://payment.zarinpal.com/pg/v4"
        response = requests.post(f"{fee_api_base}/payment/feeCalculation.json", json={
            "merchant_id": self.merchant_id, "amount": amount_irr, "currency": "IRR",
        }, timeout=20)
        response.raise_for_status()
        payload = response.json()
        data = payload.get("data")
        if not isinstance(data, dict) or data.get("code") != 100:
            raise RuntimeError("ZarinPal fee calculation failed")
        fee = data.get("fee")
        if type(fee) is not int or not 0 <= fee <= amount_irr:
            raise RuntimeError("Invalid fee returned by ZarinPal")
        if data.get("amount") != amount_irr or data.get("fee_type") != "Merchant":
            raise RuntimeError("ZarinPal amount or fee payer does not match")
        return fee

    def create_payment(self, transaction, description="Jam payment"):
        response = requests.post(f"{self.api_base}/payment/request.json", json={
            "merchant_id": self.merchant_id,
            "amount": int(transaction.amount_toman) * 10,  # provider expects IRR
            "callback_url": settings.ZARINPAL_CALLBACK_URL,
            "description": description[:255],
        }, timeout=20)
        response.raise_for_status()
        payload = response.json()
        data = payload.get("data", {})
        if data.get("code") != 100 or not data.get("authority"):
            raise RuntimeError("ZarinPal did not return a payment authority")
        transaction.gateway_payload = payload
        return {"authority": data["authority"], "payment_url": self.start_base + data["authority"]}

    def verify_payment(self, authority, amount_toman):
        response = requests.post(f"{self.api_base}/payment/verify.json", json={
            "merchant_id": self.merchant_id, "amount": int(amount_toman) * 10, "authority": authority,
        }, timeout=20)
        response.raise_for_status()
        payload = response.json()
        data = payload.get("data", {})
        if data.get("code") not in (100, 101):
            raise RuntimeError("ZarinPal verification failed")
        return {"ref_id": str(data.get("ref_id", "")), "payload": payload}
