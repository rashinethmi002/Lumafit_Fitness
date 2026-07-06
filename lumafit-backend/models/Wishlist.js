import mongoose from 'mongoose';

const wishlistSchema = new mongoose.Schema(
  {
    user_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    item_id:   { type: String, required: true },
    item_type: { type: String, required: true, enum: ['exercise', 'category', 'routine'] },
    item_name: { type: String, required: true },
    item_meta: { type: Object, default: {} },
  },
  { timestamps: true }
);

// Prevent duplicate saves of the same item per user
wishlistSchema.index({ user_id: 1, item_id: 1, item_type: 1 }, { unique: true });

export default mongoose.model('Wishlist', wishlistSchema);