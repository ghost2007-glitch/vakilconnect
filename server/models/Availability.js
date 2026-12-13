import mongoose from 'mongoose';

const weeklyScheduleEntrySchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    dayName: {
      type: String,
      enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    startTime: {
      type: String,
      required: true,
      match: [/^\d{2}:\d{2}$/, 'startTime must be HH:mm'],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^\d{2}:\d{2}$/, 'endTime must be HH:mm'],
    },
    slotDurationMinutes: {
      type: Number,
      default: 30,
      min: 15,
      max: 120,
    },
  },
  { _id: false }
);

const exceptionSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Exception date must be YYYY-MM-DD'],
    },
    isDayOff: {
      type: Boolean,
      default: true,
    },
    reason: {
      type: String,
      default: 'Unavailable',
      maxlength: 120,
    },
  },
  { _id: false }
);

const availabilitySchema = new mongoose.Schema(
  {
    lawyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    lawyerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LawyerProfile',
      required: true,
      unique: true,
    },
    timezoneOffsetMinutes: {
      type: Number,
      default: 330, // Asia/Kolkata (+05:30)
    },
    weeklySchedule: {
      type: [weeklyScheduleEntrySchema],
      default: [
        { dayOfWeek: 1, dayName: 'Monday', enabled: true, startTime: '10:00', endTime: '18:00', slotDurationMinutes: 30 },
        { dayOfWeek: 2, dayName: 'Tuesday', enabled: true, startTime: '10:00', endTime: '18:00', slotDurationMinutes: 30 },
        { dayOfWeek: 3, dayName: 'Wednesday', enabled: true, startTime: '10:00', endTime: '18:00', slotDurationMinutes: 30 },
        { dayOfWeek: 4, dayName: 'Thursday', enabled: true, startTime: '10:00', endTime: '18:00', slotDurationMinutes: 30 },
        { dayOfWeek: 5, dayName: 'Friday', enabled: true, startTime: '10:00', endTime: '17:00', slotDurationMinutes: 30 },
        { dayOfWeek: 6, dayName: 'Saturday', enabled: false, startTime: '10:00', endTime: '14:00', slotDurationMinutes: 30 },
        { dayOfWeek: 0, dayName: 'Sunday', enabled: false, startTime: '10:00', endTime: '14:00', slotDurationMinutes: 30 },
      ],
    },
    exceptions: {
      type: [exceptionSchema],
      default: [],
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

const Availability = mongoose.model('Availability', availabilitySchema);
export default Availability;
