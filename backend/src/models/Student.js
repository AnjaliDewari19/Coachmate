const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true },
    class_level: { type: Number, required: true, min: 6, max: 12 },
    roll_number: { type: String, required: true, unique: true, trim: true },
    phone: { type: String, trim: true, default: null },
    parent_phone: { type: String, trim: true, default: null },
    total_fee: { type: Number, required: true, min: 0, default: 0 },
    profile_photo: { type: String, default: null },
    joined_date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

studentSchema.index({ class_level: 1 });

studentSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Student', studentSchema);
