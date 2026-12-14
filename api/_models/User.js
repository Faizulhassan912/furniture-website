import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const BCRYPT_HASH_REGEX = /^\$2[aby]\$/;

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      default: 'admin',
    },
    gatekeeperPasscode: {
      type: String,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password or gatekeeper passcode before saving (only when modified and not already a bcrypt hash)
userSchema.pre('save', async function () {
  if (this.isModified('password') && this.password && !BCRYPT_HASH_REGEX.test(this.password)) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }

  if (
    this.isModified('gatekeeperPasscode') &&
    this.gatekeeperPasscode &&
    !BCRYPT_HASH_REGEX.test(this.gatekeeperPasscode)
  ) {
    const salt = await bcrypt.genSalt(10);
    this.gatekeeperPasscode = await bcrypt.hash(this.gatekeeperPasscode, salt);
  }
});

// Match login password (fail closed if missing)
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password || typeof enteredPassword !== 'string' || !enteredPassword) {
    return false;
  }
  return await bcrypt.compare(enteredPassword, this.password);
};

// Match gatekeeper passcode with lazy plain-text -> bcryptjs migration support
userSchema.methods.matchGatekeeperPasscode = async function (enteredPasscode) {
  if (
    !this.gatekeeperPasscode ||
    typeof enteredPasscode !== 'string' ||
    !enteredPasscode
  ) {
    return { matched: false, needsUpgrade: false };
  }

  if (BCRYPT_HASH_REGEX.test(this.gatekeeperPasscode)) {
    const matched = await bcrypt.compare(enteredPasscode, this.gatekeeperPasscode);
    return { matched, needsUpgrade: false };
  }

  // Legacy plain-text stored value: allow one-time match so route upgrades it to bcrypt
  const matched = enteredPasscode === this.gatekeeperPasscode;
  return { matched, needsUpgrade: matched };
};

const User = mongoose.model('User', userSchema);

export default User;
