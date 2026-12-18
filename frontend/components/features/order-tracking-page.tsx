"use client";

/* Demo order tracking: maps the local order onto the shared tracking screen. */

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ic } from "@/components/icons";
import { useJam, type Order } from "@/lib/state";
import { store as findStore } from "@/lib/data";
import { OrderTracking, type TrackingModel } from "@/components/features/order-tracking";

function demoModel(order: Order): TrackingModel {
  const store = findStore(order.sid);
  return {
    number: order.id,
    mode: order.mode,
    status: order.status,
    placedAt: order.placedAt,
    businessName: store?.name ?? order.sid,
    businessHref: `/store/${order.sid}`,
    businessAddress: store?.address,
    businessPhone: store?.phone,
    items: order.items.map((item) => ({ key: item.pid, name: item.name, qty: item.qty, unitPrice: item.price })),
    totals: {
      items: order.totals.items,
      discount: order.totals.discount,
      delivery: order.totals.delivery,
      total: order.totals.total,
      code: order.code,
    },
    history: order.history.map((entry) => ({ status: entry.st, at: entry.at })),
    addressText: order.addrText,
    note: order.note,
    paymentLabel:
      order.pay === "online"
        ? "پرداخت آنلاین (نمایشی)"
        : order.mode === "pickup"
          ? "پرداخت در فروشگاه (نمایشی)"
          : "پرداخت هنگام تحویل (نمایشی)",
    preferredTime: order.when && order.when !== "در اسرع وقت" ? order.when : undefined,
  };
}

function OrderTrackingInner({ orderId }: { orderId: string }) {
  const { orders, cancelOrder, addToCart, toast } = useJam();
  const params = useSearchParams();
  const isNew = params.get("new") === "1";
  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return (
      <div className="container">
        <div className="card" style={{ marginTop: 32 }}>
          <div className="empty">
            <div className="e-ic"><Ic n="alert" /></div>
            <b>سفارش پیدا نشد</b>
            <div style={{ fontSize: 14 }}>ممکن است آدرس اشتباه باشد یا این سفارش در این مرورگر ثبت نشده باشد.</div>
            <div style={{ marginTop: 16 }}>
              <Link href="/orders" className="btn btn-primary">سفارش‌های من</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <OrderTracking
      order={demoModel(order)}
      isNew={isNew}
      actions={{
        canCancel: true,
        onCancel: () => cancelOrder(order.id),
        onReorder: () => {
          order.items.forEach((item) => addToCart(order.sid, item.pid, item.qty));
          toast("به سبد اضافه شد", "ok", { label: "مشاهده سبد", href: "/cart" });
        },
      }}
    />
  );
}

export function OrderTrackingPage({ orderId }: { orderId: string }) {
  return (
    <Suspense fallback={<div className="container" style={{ minHeight: "40vh" }} />}>
      <OrderTrackingInner orderId={orderId} />
    </Suspense>
  );
}
