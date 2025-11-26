import { Request, Response } from "express";
import { Booking } from "../models/Booking";

// Get all bookings (filtered by user if not admin)
export const getBookings = async (req: any, res: Response): Promise<void> => {
  try {
    const user = req.user;

    // For now, return all bookings. You can add role-based filtering later
    const bookings = await Booking.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi lấy danh sách đặt vé",
    });
  }
};

// Get user's bookings
export const getMyBookings = async (req: any, res: Response): Promise<void> => {
  try {
    const user = req.user;

    const bookings = await Booking.find({ userId: user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi lấy danh sách đặt vé",
    });
  }
};

// Get single booking
export const getBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id).populate(
      "userId",
      "name email"
    );

    if (!booking) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy đặt vé",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi lấy thông tin đặt vé",
    });
  }
};

// Create booking
export const createBooking = async (req: any, res: Response): Promise<void> => {
  try {
    const user = req.user;
    const {
      busStopId,
      routeId,
      scheduleId,
      seatId,
      seatNumber,
      passengerName,
      travelDate,
    } = req.body;

    const booking = await Booking.create({
      userId: user._id,
      busStopId,
      routeId,
      scheduleId,
      seatId,
      seatNumber,
      passengerName,
      travelDate,
    });

    res.status(201).json({
      success: true,
      message: "Đặt vé thành công",
      data: booking,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi tạo đặt vé",
    });
  }
};

// Cancel booking
export const cancelBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy đặt vé",
      });
      return;
    }

    if (booking.status === "cancelled") {
      res.status(400).json({
        success: false,
        message: "Đặt vé này đã bị hủy",
      });
      return;
    }

    booking.status = "cancelled";
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Hủy đặt vé thành công",
      data: booking,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi hủy đặt vé",
    });
  }
};

// Delete booking
export const deleteBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);

    if (!booking) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy đặt vé",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Xóa đặt vé thành công",
      data: booking,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi xóa đặt vé",
    });
  }
};

// Update booking (admin only)
export const updateBooking = async (req: any, res: Response): Promise<void> => {
  try {
    if (req.user.role !== "admin") {
      res.status(403).json({
        success: false,
        message: "Chỉ admin mới được chỉnh sửa chuyến đi",
      });
      return;
    }

    const allowedFields = [
      "busStopId",
      "routeId",
      "scheduleId",
      "seatId",
      "seatNumber",
      "passengerName",
      "travelDate",
      "status",
    ];

    const updates: Record<string, any> = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const booking = await Booking.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!booking) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy đặt vé",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Cập nhật đặt vé thành công",
      data: booking,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi cập nhật đặt vé",
    });
  }
};
