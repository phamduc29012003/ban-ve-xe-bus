const generateId = (prefix: string) =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

const createSeats = (totalSeats: number = 30) =>
  Array.from({ length: totalSeats }).map((_, index) => ({
    id: generateId('seat'),
    number: (index + 1).toString().padStart(2, '0'),
    isBooked: false,
  }))

const createScheduleBlock = (time: string, totalSeats: number = 30) => ({
  id: generateId('schedule'),
  time,
  seats: createSeats(totalSeats),
  totalSeats,
  availableSeats: totalSeats,
})
import { Request, Response } from "express";
import { BusStop } from "../models/BusStop";
import { Booking } from "../models/Booking";

// Get all bus stops
export const getBusStops = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const busStops = await BusStop.find();

    res.status(200).json({
      success: true,
      count: busStops.length,
      data: busStops,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi lấy danh sách trạm xe buýt",
    });
  }
};

// Get single bus stop by ID
export const getBusStop = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const busStop = await BusStop.findById(req.params.id);

    if (!busStop) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy trạm xe buýt",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: busStop,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi lấy thông tin trạm xe buýt",
    });
  }
};

// Create bus stop
export const createBusStop = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const busStop = await BusStop.create(req.body);

    res.status(201).json({
      success: true,
      message: "Tạo trạm xe buýt thành công",
      data: busStop,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi tạo trạm xe buýt",
    });
  }
};

// Update bus stop
export const updateBusStop = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const busStop = await BusStop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!busStop) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy trạm xe buýt",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Cập nhật trạm xe buýt thành công",
      data: busStop,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi cập nhật trạm xe buýt",
    });
  }
};

// Delete bus stop
export const deleteBusStop = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const busStop = await BusStop.findByIdAndDelete(req.params.id);

    if (!busStop) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy trạm xe buýt",
      });
      return;
    }

    // Also delete related bookings
    await Booking.deleteMany({ busStopId: req.params.id });

    res.status(200).json({
      success: true,
      message: "Xóa trạm xe buýt thành công",
      data: busStop,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi xóa trạm xe buýt",
    });
  }
};

export const addRouteToBusStop = async (req: any, res: Response): Promise<void> => {
  try {
    if (req.user.role !== "admin") {
      res.status(403).json({
        success: false,
        message: "Chỉ admin mới được phép thêm tuyến mới",
      });
      return;
    }

    const busStop = await BusStop.findById(req.params.id);
    if (!busStop) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy trạm xe buýt",
      });
      return;
    }

    const { name, destination, scheduleTimes = [] } = req.body;

    const newRoute = {
      id: generateId("route"),
      name,
      destination,
      schedule: (scheduleTimes as string[]).map((time) => createScheduleBlock(time)),
    } as any;

    busStop.routes.push(newRoute);
    await busStop.save();

    res.status(201).json({
      success: true,
      message: "Thêm tuyến mới thành công",
      data: busStop,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi thêm tuyến mới",
    });
  }
};

// Book a seat
export const bookSeat = async (req: any, res: Response): Promise<void> => {
  try {
    const { busStopId, routeId, scheduleId, seatId } = req.body;
    const user = req.user;

    // Find the bus stop
    const busStop = await BusStop.findById(busStopId);
    if (!busStop) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy trạm xe buýt",
      });
      return;
    }

    // Find route
    const route = busStop.routes.find((r: any) => r.id === routeId);
    if (!route) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy tuyến đường",
      });
      return;
    }

    // Find schedule
    const schedule = route.schedule.find((s: any) => s.id === scheduleId);
    if (!schedule) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy lịch trình",
      });
      return;
    }

    // Find and update seat
    const seat = schedule.seats.find((s: any) => s.id === seatId);
    if (!seat) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy chỗ ngồi",
      });
      return;
    }

    if (seat.isBooked) {
      res.status(400).json({
        success: false,
        message: "Chỗ ngồi này đã được đặt",
      });
      return;
    }

    // Update seat
    seat.isBooked = true;
    seat.bookedBy = user.name || user.email;
    seat.bookingDate = new Date().toISOString();
    schedule.availableSeats--;

    await busStop.save();

    res.status(200).json({
      success: true,
      message: "Đặt chỗ ngồi thành công",
      data: { busStop },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi đặt chỗ ngồi",
    });
  }
};

// Cancel seat booking
export const cancelSeat = async (req: any, res: Response): Promise<void> => {
  try {
    const { busStopId, routeId, scheduleId, seatId } = req.body;
    const user = req.user;

    // Find the bus stop
    const busStop = await BusStop.findById(busStopId);
    if (!busStop) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy trạm xe buýt",
      });
      return;
    }

    // Find route
    const route = busStop.routes.find((r: any) => r.id === routeId);
    if (!route) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy tuyến đường",
      });
      return;
    }

    // Find schedule
    const schedule = route.schedule.find((s: any) => s.id === scheduleId);
    if (!schedule) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy lịch trình",
      });
      return;
    }

    // Find and update seat
    const seat = schedule.seats.find((s: any) => s.id === seatId);
    if (!seat) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy chỗ ngồi",
      });
      return;
    }

    // Free the seat
    seat.isBooked = false;
    seat.bookedBy = undefined;
    seat.bookingDate = undefined;
    schedule.availableSeats++;

    await busStop.save();

    res.status(200).json({
      success: true,
      message: "Hủy đặt chỗ ngồi thành công",
      data: { busStop },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Có lỗi xảy ra khi hủy đặt chỗ ngồi",
    });
  }
};
