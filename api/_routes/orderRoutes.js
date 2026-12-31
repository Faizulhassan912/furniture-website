import express from 'express';
import mongoose from 'mongoose';
import Order from '../_models/Order.js';
import { protect, admin } from '../_middleware/auth.js';
import { upload } from '../_config/cloudinary.js';
import { createPublicFormLimiter } from '../_middleware/rateLimiters.js';
import { isHoneypotTriggered } from '../_utils/formValidation.js';
import {
  validateCheckoutInput,
  resolveCheckoutItems,
  computeDeliveryAndPayment,
} from '../_utils/orderValidation.js';

const router = express.Router();
const checkoutLimiter = createPublicFormLimiter();
const ALLOWED_ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

// POST /api/orders/checkout (Public, rate-limited, server-side pricing)
router.post('/checkout', checkoutLimiter, async (req, res) => {
  try {
    if (isHoneypotTriggered(req.body)) {
      return res.status(201).json({ orderNumber: 'ORD-0000', message: 'Order received.' });
    }

    const input = validateCheckoutInput(req.body);
    if (input.error) return res.status(400).json({ message: input.error });

    const { resolvedItems, totalAmount, error: itemError } = await resolveCheckoutItems(input.rawItems);
    if (itemError) return res.status(400).json({ message: itemError });

    const { advancePct, remainingPct, advance, remainingOnDelivery, deliveryEstimate } =
      await computeDeliveryAndPayment(input.city, totalAmount);

    const productSummary = resolvedItems.map((i) => `${i.quantity}x ${i.name}`).join(', ');
    const detailsText = [
      `Payment Method: ${input.paymentMethod} (${advancePct}% Advance / ${remainingPct}% COD)`,
      `Delivery Estimate: ${deliveryEstimate}`,
      `City: ${input.city}`,
      input.notes ? `Customer Note: ${input.notes}` : '',
    ].filter(Boolean).join('\n');

    const order = new Order({
      customer: input.customer,
      phone: input.phone,
      city: input.city,
      address: `${input.address}, ${input.city}`,
      productType: 'Standard',
      productName: productSummary.slice(0, 300),
      customDesc: detailsText,
      paymentMethod: input.paymentMethod,
      deliveryEstimate,
      notes: input.notes,
      items: resolvedItems,
      amount: totalAmount,
      advance,
      image: resolvedItems[0]?.image || '',
      status: 'Processing',
    });

    const createdOrder = await order.save();
    return res.status(201).json({
      orderNumber: createdOrder.orderNumber,
      customer: createdOrder.customer,
      phone: createdOrder.phone,
      city: createdOrder.city,
      address: input.address,
      paymentMethod: createdOrder.paymentMethod,
      deliveryEstimate: createdOrder.deliveryEstimate,
      amount: totalAmount,
      advance,
      remainingOnDelivery,
      notes: createdOrder.notes,
      items: resolvedItems,
      createdAt: createdOrder.createdAt,
    });
  } catch (error) {
    console.error('Checkout Error:', error.message);
    return res.status(500).json({ message: 'Unable to place order right now. Please try again.' });
  }
});

// GET /api/orders (Admin only, supports optional ?page=&limit=)
router.get('/', protect, admin, async (req, res) => {
  try {
    if (req.query.page !== undefined) {
      const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
      const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
      const skip = (page - 1) * limit;
      const [total, orders] = await Promise.all([
        Order.countDocuments({}),
        Order.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ]);
      return res.json({ orders, total, page, totalPages: Math.ceil(total / limit) });
    }
    const orders = await Order.find({}).sort({ createdAt: -1 }).lean();
    return res.json(orders);
  } catch {
    return res.status(500).json({ message: 'Server Error' });
  }
});

// POST /api/orders (Admin)
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
  try {
    const { customer, phone, address, productType, productName, customDesc, amount, advance } = req.body;
    const orderData = { customer, phone, address, productType, productName, customDesc, amount, advance: advance || 0 };
    if (req.file) orderData.image = req.file.path;
    const createdOrder = await new Order(orderData).save();
    return res.status(201).json(createdOrder);
  } catch (error) {
    console.error('Order Creation Error:', error.message);
    return res.status(400).json({ message: 'Error creating order' });
  }
});

// PUT /api/orders/:id/status (Admin)
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }
    const { status } = req.body || {};
    if (!ALLOWED_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = status;
    return res.json(await order.save());
  } catch {
    return res.status(400).json({ message: 'Error updating order' });
  }
});

// DELETE /api/orders/:id (Admin)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    await order.deleteOne();
    return res.json({ message: 'Order removed' });
  } catch {
    return res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
