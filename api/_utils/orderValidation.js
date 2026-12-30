import Product from '../_models/Product.js';
import Content from '../_models/Content.js';
import { hasHtmlTags, isValidPhone } from './formValidation.js';

export const ALLOWED_PAYMENT_METHODS = ['JazzCash', 'EasyPaisa', 'Bank Transfer'];

export function validateCheckoutInput(body) {
  const customer = typeof body?.customer === 'string' ? body.customer.trim() : '';
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  const city = typeof body?.city === 'string' ? body.city.trim() : '';
  const address = typeof body?.address === 'string' ? body.address.trim() : '';
  const paymentMethod = typeof body?.paymentMethod === 'string' ? body.paymentMethod.trim() : '';
  const notes = typeof body?.notes === 'string' ? body.notes.trim() : '';
  const rawItems = Array.isArray(body?.items) ? body.items : [];

  if (!customer || !phone || !city || !address) {
    return { error: 'Please fill in your name, phone number, city, and delivery address.' };
  }
  if (customer.length > 100 || city.length > 80 || address.length > 400 || notes.length > 500) {
    return { error: 'One or more fields are too long.' };
  }
  if (!isValidPhone(phone)) {
    return { error: 'Please enter a valid phone number (10 to 15 digits).' };
  }
  if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
    return { error: 'Please select a valid payment method (JazzCash, EasyPaisa, or Bank Transfer).' };
  }
  if (hasHtmlTags(customer) || hasHtmlTags(city) || hasHtmlTags(address) || hasHtmlTags(notes)) {
    return { error: 'HTML tags are not allowed in form fields.' };
  }
  if (rawItems.length === 0 || rawItems.length > 20) {
    return { error: 'Your cart must contain 1 to 20 items.' };
  }

  return { customer, phone, city, address, paymentMethod, notes, rawItems };
}

export async function resolveCheckoutItems(rawItems) {
  const resolvedItems = [];
  let totalAmount = 0;

  for (const entry of rawItems) {
    const productId = entry?.productId ? String(entry.productId) : '';
    const qty = parseInt(entry?.quantity, 10);
    if (!productId || !Number.isFinite(qty) || qty < 1 || qty > 20) {
      return { error: 'Invalid item or quantity in cart.' };
    }

    let dbProduct = null;
    if (productId.match(/^[a-fA-F0-9]{24}$/)) {
      dbProduct = await Product.findById(productId).select('name slug price image').lean();
    }
    if (!dbProduct && entry?.slug) {
      dbProduct = await Product.findOne({ slug: String(entry.slug) }).select('name slug price image').lean();
    }
    if (!dbProduct) {
      return { error: 'One of the products in your cart is no longer available.' };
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

  return { resolvedItems, totalAmount };
}

export async function computeDeliveryAndPayment(city, totalAmount) {
  const settingsDoc = await Content.findOne({ type: 'settings' }).select('data.settings').lean();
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
  const deliveryEstimate =
    city.toLowerCase() === 'lahore'
      ? `Within ${lahoreDays} working days`
      : `Within ${pakistanDays} working days`;

  return { advancePct, remainingPct, advance, remainingOnDelivery, deliveryEstimate };
}
