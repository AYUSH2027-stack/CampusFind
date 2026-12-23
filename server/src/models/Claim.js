import mongoose from 'mongoose';

export const CLAIM_STATUSES = ['pending', 'reviewed', 'resolved'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: [true, 'Item reference is required'],
      index: true,
    },
    claimantName: {
      type: String,
      required: [true, 'Your name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    claimantEmail: {
      type: String,
      required: [true, 'Your email is required'],
      trim: true,
      lowercase: true,
      select: false,
      validate: {
        validator: (value) => EMAIL_REGEX.test(value),
        message: 'Please provide a valid email address',
      },
    },
    message: {
      type: String,
      required: [true, 'Proof or ownership explanation is required'],
      trim: true,
      minlength: [10, 'Explanation must be at least 10 characters'],
      maxlength: [1000, 'Explanation cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: CLAIM_STATUSES,
        message: 'Invalid claim status',
      },
      default: 'pending',
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, ret) => { delete ret.claimantEmail; },
    },
  }
);

claimSchema.index({ item: 1, createdAt: -1 });

const Claim = mongoose.model('Claim', claimSchema);

export default Claim;
