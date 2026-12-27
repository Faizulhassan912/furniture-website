import express from 'express';
import Order from '../_models/Order.js';
import { protect, admin } from '../_middleware/auth.js';
import { upload } from '../_config/cloudinary.js';

const router = express.Router();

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
