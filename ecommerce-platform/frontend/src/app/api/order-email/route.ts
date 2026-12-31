import { NextResponse } from 'next/server';
import { sendOrderEmail } from '@/lib/mailer';
import type { Order } from '@/types/order';

export async function POST(req: Request) {
  let body: {
    type?: 'placed' | 'delivered';
    order?: Partial<Order> & { orderNumber?: string; customerEmail?: string };
  } = {};

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request.' }, { status: 400 });
  }

  const type = body.type;
  const order = body.order;

  if (type !== 'placed' && type !== 'delivered') {
    return NextResponse.json({ ok: false, error: 'type must be placed or delivered.' }, { status: 400 });
  }
  if (!order?.orderNumber || !order?.customerEmail) {
    return NextResponse.json(
      { ok: false, error: 'order.orderNumber and order.customerEmail are required.' },
      { status: 400 },
    );
  }

  const result = await sendOrderEmail(
    {
      ...order,
      orderNumber: order.orderNumber,
      customerEmail: order.customerEmail,
    },
    type,
  );

  if (!result.sent) {
    return NextResponse.json(
      { ok: false, mode: result.mode, error: result.error || 'Email delivery failed.' },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    mode: result.mode,
    message:
      result.mode === 'smtp'
        ? type === 'delivered'
          ? `Order delivered confirmation email sent to ${order.customerEmail}.`
          : `Order confirmation email sent to ${order.customerEmail}.`
        : type === 'delivered'
          ? `Order delivered email queued (dev mode) for ${order.customerEmail}.`
          : `Order confirmation email queued (dev mode) for ${order.customerEmail}.`,
  });
}
