import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    businessName: { type: String, trim: true, maxlength: 150 },
  },
  { timestamps: true },
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);

const plain = (d) => d && {
  id: String(d._id), name: d.name, email: d.email, role: d.role, businessName: d.businessName, passwordHash: d.passwordHash,
};

// The routes only talk to this small interface, so tests can swap in a fake.
export const userRepo = {
  async findByEmail(email) {
    return plain(await User.findOne({ email }).select('+passwordHash').lean());
  },
  async findById(id) {
    return mongoose.isValidObjectId(id) ? plain(await User.findById(id).lean()) : null;
  },
  async create(data) {
    try {
      return plain((await User.create(data)).toObject());
    } catch (err) {
      if (err.code === 11000) throw Object.assign(new Error('duplicate'), { code: 'DUPLICATE' });
      throw err;
    }
  },
};
