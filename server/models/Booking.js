import mongoose from 'mongoose';

const ACTIVE_STATUSES = new Set(['pending', 'confirmed']);

export function computeIsActive(status) {
  return ACTIVE_STATUSES.has(status);
}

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
    lawyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lawyerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LawyerProfile',
      required: true,
    },
    slotStart: {
      type: Date,
      required: true,
    },
    slotEnd: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    meetingLink: {
      type: String,
      default: '',
      maxlength: 300,
    },
    clientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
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
    matterSummary: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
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
    autoIndex: true,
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

// Keep isActive synchronized with status automatically on validate & save
bookingSchema.pre('validate', function syncActiveOnValidate() {
  this.isActive = computeIsActive(this.status);
});

bookingSchema.pre('save', function syncActiveOnSave() {
  this.isActive = computeIsActive(this.status);
});

bookingSchema.pre('findOneAndUpdate', function syncActiveOnUpdate() {
  const update = this.getUpdate() || {};
  const nextStatus = update.status || update.$set?.status;
  if (nextStatus) {
    if (!update.$set) update.$set = {};
    update.$set.isActive = computeIsActive(nextStatus);
    delete update.isActive;
  }
});

// Main double-booking guarantee: at most one active booking per lawyer per slotStart
bookingSchema.index(
  { lawyer: 1, slotStart: 1 },
  {
    unique: true,
    partialFilterExpression: { isActive: true },
    name: 'uniq_active_lawyer_slot',
  }
);

bookingSchema.index({ client: 1, createdAt: -1 });
bookingSchema.index({ lawyer: 1, createdAt: -1 });
bookingSchema.index({ status: 1, isActive: 1, createdAt: 1 });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
