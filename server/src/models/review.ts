import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IReview extends Document {
  productId: string;
  author: string;
  rating: number;
  text: string;
  riskScore?: number;
  moderatorReason?: string;
  status: 'pending' | 'approved' | 'rejected';
  flags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    productId: {
      type: String,
      required: [true, 'Product ID is required'],
      trim: true,
    },

    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      minlength: [2, 'Author name must be at least 2 characters'],
      maxlength: [100, 'Author name cannot exceed 100 characters'],
    },

    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
    },

    text: {
      type: String,
      trim: true,
      maxlength: [2000, 'Review text cannot exceed 2000 characters'],
      required: [true, 'Review text is required'],
    },

    riskScore: {
      type: Number,
      min: [0, 'Risk score cannot be less than 0'],
      max: [100, 'Risk score cannot be greater than 100'],
      default: 0,
    },

    moderatorReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Moderator reason cannot exceed 500 characters'],
    },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },

    flags: {
      type: [String],
      default: [],
      validate: {
        validator: (value: string[]) =>
          value.every(
            (flag) => typeof flag === 'string' && flag.trim().length > 0,
          ),
        message: 'All flags must be non-empty strings',
      },
    },
  },
  {
    timestamps: true,
  },
);

const Review: Model<IReview> = mongoose.model<IReview>(
  'Review',
  reviewSchema,
);

export default Review;