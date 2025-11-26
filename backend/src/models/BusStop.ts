import mongoose, { Schema, Document } from "mongoose";

export interface ISeat extends Document {
  id: string;
  number: string;
  isBooked: boolean;
  bookedBy?: string;
  bookingDate?: string;
}

export interface IScheduleTime extends Document {
  id: string;
  time: string;
  seats: ISeat[];
  totalSeats: number;
  availableSeats: number;
}

export interface IBusRoute extends Document {
  id: string;
  name: string;
  destination: string;
  schedule: IScheduleTime[];
}

export interface IBusStop extends Document {
  name: string;
  location: string;
  routes: IBusRoute[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SeatSchema = new Schema<ISeat>(
  {
    id: { type: String, required: true },
    number: { type: String, required: true },
    isBooked: { type: Boolean, default: false },
    bookedBy: { type: String },
    bookingDate: { type: String },
  },
  { _id: false }
);

const ScheduleTimeSchema = new Schema<IScheduleTime>(
  {
    id: { type: String, required: true },
    time: { type: String, required: true },
    seats: { type: [SeatSchema], default: [] },
    totalSeats: { type: Number, default: 30 },
    availableSeats: { type: Number, default: 30 },
  },
  { _id: false }
);

const BusRouteSchema = new Schema<IBusRoute>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    destination: { type: String, required: true },
    schedule: { type: [ScheduleTimeSchema], default: [] },
  },
  { _id: false }
);

const BusStopSchema = new Schema<IBusStop>(
  {
    name: {
      type: String,
      required: [true, "Tên trạm xe buýt là bắt buộc"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Địa chỉ là bắt buộc"],
      trim: true,
    },
    routes: {
      type: [BusRouteSchema],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const BusStop = mongoose.model<IBusStop>("BusStop", BusStopSchema);
