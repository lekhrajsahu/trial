import { writeFileSync, existsSync, mkdirSync } from "fs";
import path from "path";

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { frontImage, rearImage, frontTime, rearTime, userAgent, clientTime } = body;

    if (!frontImage || !rearImage) {
      return { statusCode: 400, body: JSON.stringify({ success: false, error: "Missing images" }) };
    }

    const uploadsDir = "/tmp/uploads";
    if (!existsSync(uploadsDir)) mkdirSync(uploadsDir);

    const saveImage = (dataUrl, fileName) => {
      const base64Data = dataUrl.replace(/^data:image\/jpeg;base64,/, "");
      const filePath = path.join(uploadsDir, fileName);
      writeFileSync(filePath, base64Data, "base64");
      return filePath;
    };

    const timestamp = Date.now();
    const frontFile = `front_${timestamp}.jpg`;
    const rearFile = `rear_${timestamp}.jpg`;

    saveImage(frontImage, frontFile);
    saveImage(rearImage, rearFile);

    const record = {
      frontFile,
      rearFile,
      frontTime,
      rearTime,
      userAgent,
      clientTime,
      serverTime: new Date().toISOString()
    };

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, record })
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, error: err.message })
    };
  }
};
