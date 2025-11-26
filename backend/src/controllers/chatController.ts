import { Request, Response } from "express";
import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";
import { BusStop } from "../models/BusStop";

let genAI: GoogleGenerativeAI | null = null;

const getGenAI = (): GoogleGenerativeAI => {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
};

// retry util (xử lý 429/5xx)
async function withRetry<T>(
  fn: () => Promise<T>,
  { retries = 3, baseMs = 500 }: { retries?: number; baseMs?: number } = {}
): Promise<T> {
  let lastErr: any;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (e: any) {
      lastErr = e;
      const status = e?.status || e?.response?.status;
      // chỉ retry khi 429/5xx
      if (!(status === 429 || (status >= 500 && status < 600))) break;
      const delay = baseMs * Math.pow(2, i);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

export const chatWithGemini = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== "string") {
      res.status(400).json({ success: false, message: "Tin nhắn là bắt buộc" });
      return;
    }
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        success: false,
        message:
          "Gemini API key chưa được cấu hình. Thêm GEMINI_API_KEY vào .env",
      });
      return;
    }

    // 1) Lấy dữ liệu trạm
    const busStops = await BusStop.find({ isActive: true });
    const busStopsContext = busStops.map((stop) => ({
      name: stop.name,
      location: stop.location,
      routes: stop.routes.map((route: any) => ({
        name: route.name,
        destination: route.destination,
        schedules: route.schedule.map((s: any) => ({
          time: s.time,
          availableSeats: s.availableSeats,
          totalSeats: s.totalSeats,
        })),
      })),
    }));

    // 2) System instruction (đặt vào model)
    const systemInstruction = `
Bạn là một trợ lý thông minh cho hệ thống trạm xe buýt.
Hãy trả lời bằng tiếng Việt, thân thiện và hữu ích.
Khi người dùng hỏi:
- Xe buýt gần nhất: dựa vào location của các trạm
- Xe buýt nhanh nhất: dựa vào lịch trình sớm nhất
- Tuyến đường: mô tả tên tuyến, điểm đến
- Ghế trống: dựa vào availableSeats

Dữ liệu trạm (rút gọn):
${JSON.stringify(busStopsContext, null, 2)}
`.trim();

    // 3) Chọn model đúng (KHÔNG dùng "models/..."), ưu tiên các model mới nhất
    const ai = getGenAI();
    const modelNames = [
      "gemini-2.5-flash",
      "gemini-2.5-flash-lite",
      "gemini-2.5-pro",
      "gemini-2.0-flash",
      "gemini-2.0-flash-lite",
    ];

    let text: string | undefined;

    for (const name of modelNames) {
      try {
        const model: GenerativeModel = ai.getGenerativeModel({
          model: name,
          systemInstruction, // đưa systemPrompt vào đây
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1024,
          },
        });

        // 4) Gọi API theo SDK v1
        const result = await withRetry(
          () =>
            model.generateContent({
              contents: [
                {
                  role: "user",
                  parts: [{ text: `Người dùng hỏi: ${message}` }],
                },
              ],
            }),
          { retries: 3, baseMs: 600 }
        );

        text = result.response.text();
        if (text && text.trim().length > 0) break;
      } catch (err: any) {
        console.error(`Model ${name} failed:`, err?.message || err);
        // thử model kế tiếp
      }
    }

    if (!text) {
      throw new Error("Tất cả các model đều không khả dụng hoặc trả về rỗng.");
    }

    res.status(200).json({
      success: true,
      data: { message: text, timestamp: new Date().toISOString() },
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      success: false,
      message:
        error?.message ||
        "Có lỗi xảy ra khi giao tiếp với AI. Vui lòng thử lại.",
    });
  }
};
