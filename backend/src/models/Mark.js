const mongoose = require('mongoose');

const markSchema = new mongoose.Schema(
  {
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    subject: { type: String, required: true, trim: true },
    test_name: { type: String, required: true, trim: true },
    marks_obtained: { type: Number, required: true, min: 0 },
    max_marks: { type: Number, required: true, min: 1 },
    test_date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

markSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Mark', markSchema);
