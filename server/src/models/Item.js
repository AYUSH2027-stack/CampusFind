import mongoose from 'mongoose';

export const ITEM_TYPES = ['lost', 'found'];
export const ITEM_CATEGORIES = [
  'wallet',
  'phone',
  'keys',
  'id-card',
  'books',
  'electronics',
  'bag',
  'other',
];
export const ITEM_STATUSES = ['open', 'recovered'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidHttpUrl(value) {
  if (value === null || value === undefined || value === '') {
    return true;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const itemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, 'Report type (lost or found) is required'],
      enum: {
        values: ITEM_TYPES,
        message: 'Report type must be either lost or found',
      },
      lowercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Item title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ITEM_CATEGORIES,
        message: 'Invalid item category',
      },
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    location: {
      type: String,
      required: [true, 'Campus location is required'],
      trim: true,
      minlength: [2, 'Location must be at least 2 characters'],
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    dateOccurred: {
      type: Date,
      required: [true, 'Date lost or found is required'],
      validate: {
        validator(value) {
          if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
            return false;
          }
          return value.getTime() <= Date.now();
        },
        message: 'Date lost or found must be a valid date not in the future',
      },
    },
    imageUrl: {
      type: String,
      default: null,
      trim: true,
      set: (value) => (value === '' || value === undefined ? null : value),
      validate: {
        validator: isValidHttpUrl,
        message: 'Image URL must be a valid http:// or https:// URL',
      },
    },
    reporterName: {
      type: String,
      required: [true, 'Reporter name is required'],
      trim: true,
      minlength: [2, 'Reporter name must be at least 2 characters'],
      maxlength: [80, 'Reporter name cannot exceed 80 characters'],
    },
    reporterEmail: {
      type: String,
      required: [true, 'Reporter email is required'],
      trim: true,
      lowercase: true,
      select: false,
      validate: {
        validator: (value) => EMAIL_REGEX.test(value),
        message: 'Please provide a valid reporter email address',
      },
    },
    status: {
      type: String,
      enum: {
        values: ITEM_STATUSES,
        message: 'Status must be either open or recovered',
      },
      default: 'open',
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, ret) => { delete ret.reporterEmail; },
    },
  }
);

itemSchema.index({ type: 1, category: 1, status: 1, createdAt: -1 });
itemSchema.index({ status: 1, createdAt: -1 });

const Item = mongoose.model('Item', itemSchema);

export default Item;
