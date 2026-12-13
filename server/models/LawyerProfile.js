import mongoose from 'mongoose';

const timelineItemSchema = new mongoose.Schema(
  {
    period: { type: String, required: true, maxlength: 40 },
    role: { type: String, required: true, maxlength: 140 },
    description: { type: String, required: true, maxlength: 500 },
  },
  { _id: false }
);

const availabilityDaySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    enabled: { type: Boolean, default: true },
    hours: { type: String, default: '10:00 AM – 06:00 PM', maxlength: 40 },
  },
  { _id: false }
);

const lawyerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    barEnrolmentNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 40,
    },
    stateBarCouncil: {
      type: String,
      default: 'Bar Council of India',
      trim: true,
      maxlength: 80,
    },
    practiceAreas: {
      type: [String],
      default: ['Corporate Law'],
    },
    practiceAreaKeys: {
      type: [String],
      default: ['corporate'],
    },
    profileTags: {
      type: [String],
      default: ['Corporate Law'],
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    languagesDetailed: {
      type: [String],
      default: ['English (Fluent)'],
    },
    experienceYears: {
      type: Number,
      default: 1,
      min: 0,
      max: 70,
    },
    courtsSummary: {
      type: String,
      default: 'High Court',
      maxlength: 120,
    },
    courtsList: {
      type: [String],
      default: ['High Court'],
    },
    about: {
      type: String,
      default: '',
      maxlength: 1500,
    },
    consultationFee: {
      type: Number,
      default: 1500,
      min: 0,
      max: 50000,
    },
    durationMinutes: {
      type: Number,
      default: 30,
      min: 15,
      max: 120,
    },
    image: {
      type: String,
      default: '/images/lawyer_arjun_mehta.jpg',
      maxlength: 300,
    },
    experienceTimeline: {
      type: [timelineItemSchema],
      default: [],
    },
    weeklyAvailability: {
      type: [availabilityDaySchema],
      default: [
        { day: 'Monday', enabled: true, hours: '10:00 AM – 06:00 PM' },
        { day: 'Tuesday', enabled: true, hours: '10:00 AM – 06:00 PM' },
        { day: 'Wednesday', enabled: true, hours: '10:00 AM – 06:00 PM' },
        { day: 'Thursday', enabled: true, hours: '10:00 AM – 06:00 PM' },
        { day: 'Friday', enabled: true, hours: '10:00 AM – 05:00 PM' },
        { day: 'Saturday', enabled: false, hours: '10:00 AM – 02:00 PM' },
      ],
    },
    availableSlots: {
      type: [String],
      default: ['10:00 AM', '11:30 AM', '03:00 PM', '04:30 PM', '06:00 PM'],
    },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Pending',
    },
    submittedDate: {
      type: String,
      default: () =>
        new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
    },
  },
  {
    timestamps: true,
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

// Indexes for search, filters, and verification queue
lawyerProfileSchema.index({ verificationStatus: 1, city: 1 });
lawyerProfileSchema.index({ practiceAreaKeys: 1 });
lawyerProfileSchema.index({ practiceAreas: 1 });
lawyerProfileSchema.index({ languages: 1 });
lawyerProfileSchema.index({ experienceYears: -1 });
lawyerProfileSchema.index({ name: 'text', city: 'text', courtsSummary: 'text', practiceAreas: 'text' });

const LawyerProfile = mongoose.model('LawyerProfile', lawyerProfileSchema);
export default LawyerProfile;
