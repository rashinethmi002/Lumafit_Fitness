import express from 'express';
import Wishlist from '../models/Wishlist.js';
import auth from '../middleware/authMiddleware.js';   // your existing JWT middleware

const router = express.Router();
router.use(auth);

// GET /api/wishlist — fetch all saved items
router.get('/', async (req, res) => {
  try {
    const items = await Wishlist.find({ user_id: req.user.id }).sort({ createdAt: -1 });
    res.json({ wishlist: items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch wishlist.' });
  }
});

// POST /api/wishlist — save an item
router.post('/', async (req, res) => {
  const { item_id, item_type, item_name, item_meta = {} } = req.body;
  if (!item_id || !item_type || !item_name)
    return res.status(400).json({ message: 'item_id, item_type, and item_name are required.' });
  try {
    const item = await Wishlist.findOneAndUpdate(
      { user_id: req.user.id, item_id, item_type },
      { $setOnInsert: { item_name, item_meta } },
      { upsert: true, new: true, rawResult: true }
    );
    const alreadyExisted = !item.lastErrorObject?.upserted;
    res.status(alreadyExisted ? 200 : 201).json({
      message: alreadyExisted ? 'Already saved.' : 'Saved!',
      already: alreadyExisted,
      item: item.value,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save item.' });
  }
});

// GET /api/wishlist/check?item_id=&item_type= — is this item saved?
router.get('/check', async (req, res) => {
  const { item_id, item_type } = req.query;
  if (!item_id || !item_type)
    return res.status(400).json({ message: 'item_id and item_type are required.' });
  try {
    const item = await Wishlist.findOne({ user_id: req.user.id, item_id, item_type });
    res.json({ saved: !!item, wishlist_id: item?._id ?? null });
  } catch (err) {
    res.status(500).json({ message: 'Failed to check wishlist.' });
  }
});

// DELETE /api/wishlist/clear — remove everything
router.delete('/clear', async (req, res) => {
  try {
    await Wishlist.deleteMany({ user_id: req.user.id });
    res.json({ message: 'Wishlist cleared.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to clear wishlist.' });
  }
});

// DELETE /api/wishlist/:id — remove one item by its MongoDB _id
router.delete('/:id', async (req, res) => {
  try {
    const result = await Wishlist.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    if (!result) return res.status(404).json({ message: 'Item not found in your wishlist.' });
    res.json({ message: 'Removed from wishlist.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove item.' });
  }
});

export default router;