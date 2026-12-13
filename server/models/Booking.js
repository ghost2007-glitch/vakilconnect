import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    clientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    lawyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LawyerProfile',
      required: true,
    },
    lawyerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lawyerSlug: {
      type: String,
      required: true,
    },
    lawyerName: {
      type: String,
      required: true,
    },
    lawyerSubtitle: {
      type: String,
      required: true,
    },
    lawyerPracticeLine: {
      type: String,
      required: true,
    },
    lawyerImage: {
      type: String,
      default: '/images/lawyer_arjun_mehta.jpg',
    },
    practiceTopic: {
      type: String,
      default: 'Legal Consultation',
      maxlength: 140,
    },
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'],
    },
    slot: {
      type: String,
      required: true,
      maxlength: 20,
    },
    matterSummary: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Awaiting Confirmation', 'Completed', 'Cancelled', 'Declined'],
      default: 'Awaiting Confirmation',
    },
    fee: {
      type: Number,
      default: 1500,
      min: 0,
    },
    durationMinutes: {
      type: Number,
      default: 30,
      min: 15,
    },
    callFormat: {
      type: String,
      default: 'Encrypted Video Consultation',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Unique compound index preventing double-booking of the same active lawyer slot
bookingSchema.index(
  { lawyer: 1, date: 1, slot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['Confirmed', 'Awaiting Confirmation'] },
    },
  }
);

bookingSchema.index({ client: 1, createdAt: -1 });
bookingSchema.index({ lawyerUser: 1, createdAt: -1 });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
