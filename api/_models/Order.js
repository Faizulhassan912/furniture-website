import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true
    },
    customer: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    productType: {
      type: String,
      enum: ['Standard', 'Custom'],
      required: true,
    },
    productName: {
      type: String,
    },
    customDesc: {
      type: String,
    },
    image: {
      type: String, // Ref image for custom orders
    },
    amount: {
      type: Number,
      required: true,
    },
    advance: {
      type: Number,
      default: 0,
    },
    city: {
      type: String,
      trim: true,
    },
    paymentMethod: {
      type: String,
      enum: ['JazzCash', 'EasyPaisa', 'Bank Transfer', ''],
      default: '',
    },
    deliveryEstimate: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    items: [
      {
        productId: String,
        name: String,
        slug: String,
        price: Number,
        quantity: Number,
        image: String,
      },
    ],
    status: {
      type: String,
      enum: ['Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Processing'
    }
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to generate order number if not exists
orderSchema.pre('validate', async function () {
  if (!this.orderNumber) {
    const lastOrder = await mongoose
      .model('Order')
      .findOne({}, { orderNumber: 1 })
      .sort({ createdAt: -1 })
      .lean();
    let nextNum = 1001;
    if (lastOrder?.orderNumber) {
      const match = String(lastOrder.orderNumber).match(/(\d+)$/);
      if (match) nextNum = Math.max(nextNum, parseInt(match[1], 10) + 1);
    } else {
      const count = await mongoose.model('Order').countDocuments();
      nextNum = 1000 + count + 1;
    }
    this.orderNumber = `ORD-${nextNum}`;
  }
});

orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

const Order = mongoose.model('Order', orderSchema);

export default Order;
