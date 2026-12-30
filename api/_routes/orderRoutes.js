import express from 'express';
import Order from '../_models/Order.js';
import Product from '../_models/Product.js';
import Content from '../_models/Content.js';
import { protect, admin } from '../_middleware/auth.js';
import { upload } from '../_config/cloudinary.js';
import { createPublicFormLimiter } from '../_middleware/rateLimiters.js';
import {
  isHoneypotTriggered,
  hasHtmlTags,
  isValidPhone,
} from '../_utils/formValidation.js';

const router = express.Router();
const checkoutLimiter = createPublicFormLimiter();
const ALLOWED_PAYMENT_METHODS = ['JazzCash', 'EasyPaisa', 'Bank Transfer'];

// Public Checkout Endpoint (rate-limited, validated, server-side pricing)
// POST /api/orders/checkout
router.post('/checkout', checkoutLimiter, async (req, res) => {
  try {
    if (isHoneypotTriggered(req.body)) {
      return res.status(201).json({
        orderNumber: 'ORD-0000',
        message: 'Order received.',
      });
    }

    const customer = typeof req.body?.customer === 'string' ? req.body.customer.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const city = typeof req.body?.city === 'string' ? req.body.city.trim() : '';
    const address = typeof req.body?.address === 'string' ? req.body.address.trim() : '';
    const paymentMethod =
      typeof req.body?.paymentMethod === 'string' ? req.body.paymentMethod.trim() : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!customer || !phone || !city || !address) {
      return res.status(400).json({
        message: 'Please fill in your name, phone number, city, and delivery address.',
      });
    }
    if (customer.length > 100 || city.length > 80 || address.length > 400 || notes.length > 500) {
      return res.status(400).json({ message: 'One or more fields are too long.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({
        message: 'Please enter a valid phone number (10 to 15 digits).',
      });
    }
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        message: 'Please select a valid payment method (JazzCash, EasyPaisa, or Bank Transfer).',
      });
    }
    if (
      hasHtmlTags(customer) ||
      hasHtmlTags(city) ||
      hasHtmlTags(address) ||
      hasHtmlTags(notes)
    ) {
      return res.status(400).json({ message: 'HTML tags are not allowed in form fields.' });
    }
    if (rawItems.length === 0 || rawItems.length > 20) {
      return res.status(400).json({ message: 'Your cart must contain 1 to 20 items.' });
    }

    // Re-fetch real prices from database so client can never tamper with totals
    const resolvedItems = [];
    let totalAmount = 0;

    for (const entry of rawItems) {
      const productId = entry?.productId ? String(entry.productId) : '';
      const qty = parseInt(entry?.quantity, 10);
      if (!productId || !Number.isFinite(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({ message: 'Invalid item or quantity in cart.' });
      }

      let dbProduct = null;
      if (productId.match(/^[a-fA-F0-9]{24}$/)) {
        dbProduct = await Product.findById(productId).lean();
      }
      if (!dbProduct && entry?.slug) {
        dbProduct = await Product.findOne({ slug: String(entry.slug) }).lean();
      }
      if (!dbProduct) {
        return res.status(400).json({
          message: 'One of the products in your cart is no longer available.',
        });
      }

      const unitPrice = Number(dbProduct.price) > 0 ? Number(dbProduct.price) : 0;
      totalAmount += unitPrice * qty;
      resolvedItems.push({
        productId: String(dbProduct._id),
        name: dbProduct.name,
        slug: dbProduct.slug,
        price: unitPrice,
        quantity: qty,
        image: dbProduct.image || '',
      });
    }

    const settingsDoc = await Content.findOne({ type: 'settings' }).lean();
    const s = settingsDoc?.data?.settings || {};
    const lahoreDays = Math.max(1, parseInt(s.lahoreDeliveryDays, 10) || 7);
    const pakistanDays = Math.max(1, parseInt(s.pakistanDeliveryDays, 10) || 10);
    const advancePct = Math.min(
      100,
      Math.max(0, Number.isFinite(Number(s.advancePercent)) ? Number(s.advancePercent) : 50)
    );
    const remainingPct = 100 - advancePct;

    const advance = Math.round(totalAmount * (advancePct / 100));
    const remainingOnDelivery = totalAmount - advance;
    const isLahore = city.toLowerCase() === 'lahore';
    const deliveryEstimate = isLahore
      ? `Within ${lahoreDays} working days`
      : `Within ${pakistanDays} working days`;

    const productSummary = resolvedItems
      .map((item) => `${item.quantity}x ${item.name}`)
      .join(', ');

    const detailsText = [
      `Payment Method: ${paymentMethod} (${advancePct}% Advance / ${remainingPct}% COD)`,
      `Delivery Estimate: ${deliveryEstimate}`,
      `City: ${city}`,
      notes ? `Customer Note: ${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const order = new Order({
      customer,
      phone,
      city,
      address: `${address}, ${city}`,
      productType: 'Standard',
      productName: productSummary.slice(0, 300),
      customDesc: detailsText,
      paymentMethod,
      deliveryEstimate,
      notes,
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
      address,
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

// Get all orders (Admin only, supports optional ?page=&limit= pagination)
router.get('/', protect, admin, async (req, res) => {
  try {
    if (req.query.page !== undefined) {
      const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
      const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
      const skip = (page - 1) * limit;

      const [total, orders] = await Promise.all([
        Order.countDocuments({}),
        Order.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ]);

      return res.json({
        orders,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      });
    }

    const orders = await Order.find({}).sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Server Error' });
  }
});

// Create new order (can be from inquiry conversion or manual entry)
// Includes optional image upload for custom orders
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
  try {
    const { customer, phone, address, productType, productName, customDesc, amount, advance } = req.body;
    
    const orderData = {
      customer,
      phone,
      address,
      productType,
      productName,
      customDesc,
      amount,
      advance: advance || 0
    };

    if (req.file) {
      orderData.image = req.file.path;
    }

    const order = new Order(orderData);
    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    console.error('Order Creation Error:', error);
    res.status(400).json({ message: 'Error creating order', error: error.message });
  }
});

// Update order status
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (order) {
      order.status = req.body.status || order.status;
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(400).json({ message: 'Error updating order' });
  }
});

// Delete order
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (order) {
      await order.deleteOne();
      res.json({ message: 'Order removed' });
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
