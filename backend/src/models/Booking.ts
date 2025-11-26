import mongoose, { Schema, Document } from "mongoose";

export interface IBooking extends Document {
  userId: mongoose.Types.ObjectId;
  busStopId: string;
  routeId: string;
  scheduleId: string;
  seatId: string;
  seatNumber: string;
  passengerName: string;
  bookingDate: Date;
  travelDate: string;
  status: "confirmed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID là bắt buộc"],
    },
    busStopId: {
      type: String,
      required: [true, "Bus Stop ID là bắt buộc"],
    },
    routeId: {
      type: String,
      required: [true, "Route ID là bắt buộc"],
    },
    scheduleId: {
      type: String,
      required: [true, "Schedule ID là bắt buộc"],
    },
    seatId: {
      type: String,
      required: [true, "Seat ID là bắt buộc"],
    },
    seatNumber: {
      type: String,
      required: [true, "Seat Number là bắt buộc"],
    },
    passengerName: {
      type: String,
      required: [true, "Tên hành khách là bắt buộc"],
      trim: true,
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
    travelDate: {
      type: String,
      required: [true, "Ngày đi là bắt buộc"],
    },
    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
  },
  {
    timestamps: true,
  }
);

export const Booking = mongoose.model<IBooking>("Booking", BookingSchema);
