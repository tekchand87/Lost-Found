import mongoose from "mongoose";
import bcryptjs from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    registrationNumber: {
      type: String,
      required: [true, "Registration number is required"],
      unique: true,
      trim: true,
      uppercase: true,
      index: true, // Optimized query lookups
    },

    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true, // Optimized query lookups
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
      select: false, // Security: Prevents password from leaking in API queries by default
    },

    phone: {
      type: String,
      default: null,
      trim: true,
    },

    profileImage: {
      type: String,
      default: null, // Fallback URL
    },

    role: {
      type: String,
      enum: {
        values: ["USER", "ADMIN"],
        message: "{VALUE} is not a supported role",
      },
      default: "USER",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    verificationToken: { type: String, default: null, select: false },
    verificationTokenExpires: { type: Date, default: null, select: false },
    resetPasswordToken: { type: String, default: null, select: false },
    resetPasswordExpires: { type: Date, default: null, select: false },
    refreshToken: { type: String, default: null, select: false },
    refreshTokenExpires: { type: Date, default: null, select: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

//  1. Pre-Save Middleware: Automatically hash passwords before database write
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcryptjs.genSalt(12);
  this.password = await bcryptjs.hash(this.password, salt);
});

//  2. Instance Method: Compare incoming password with stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  // 'this.password' is only available if explicitly selected in the query
  return await bcryptjs.compare(candidatePassword, this.password);
};

 const userModel = mongoose.model("User", userSchema);
export default userModel;
