const mongoose = require('mongoose');

const feePaymentSchema = new mongoose.Schema(
  {
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    amount_paid: { type: Number, required: true, min: 0.01 },
    payment_date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    status: { type: String, required: true, enum: ['Paid', 'Partial'] },
    remarks: { type: String, trim: true, default: null },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

feePaymentSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('FeePayment', feePaymentSchema);
