import mongoose from 'mongoose';

const taxonomySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['topic', 'pattern'],
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
  },
  { timestamps: true }
);

taxonomySchema.index({ user: 1, type: 1, name: 1 }, { unique: true });

export const Taxonomy = mongoose.model('Taxonomy', taxonomySchema);
