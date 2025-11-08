// pages/api/resize.js
import sharp from 'sharp';

export default async function handler(req, res) {
  const { url, width: customWidthParam, height: customHeightParam } = req.query;
  if (!url) {
    return res.status(400).json({ error: "Missing 'url' query parameter" });
  }

  try {
    // تحميل الصورة من الرابط
    const response = await fetch(url);
    if (!response.ok) {
      return res.status(response.status).json({ error: "Failed to fetch image" });
    }
    const arrayBuffer = await response.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    // قراءة بيانات الميتا للحصول على الأبعاد الأصلية
    const metadata = await sharp(inputBuffer).metadata();
    let origWidth = metadata.width;
    let origHeight = metadata.height;

    
    let targetWidth = origWidth;
    let targetHeight = origHeight;

    if (customWidthParam || customHeightParam) {
      if (customWidthParam) {
        targetWidth = parseInt(customWidthParam, 10);
      }
      if (customHeightParam) {
        targetHeight = parseInt(customHeightParam, 10);
      }
     
      if (customWidthParam && !customHeightParam) {
        targetHeight = Math.round((origHeight / origWidth) * targetWidth);
      } else if (!customWidthParam && customHeightParam) {
        targetWidth = Math.round((origWidth / origHeight) * targetHeight);
      }
    }

    // تغيير حجم الصورة باستخدام الأبعاد المستهدفة
    const outputBuffer = await sharp(inputBuffer)
      .resize({
        width: targetWidth,
        height: targetHeight,
        fit: 'inside',
      })
      .png() // يمكن تعديل تنسيق الصورة أو إعدادات الجودة حسب الحاجة
      .toBuffer();

    // إرسال الصورة الناتجة
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 's-maxage=31536000, stale-while-revalidate');
    res.status(200).send(outputBuffer);
  } catch (error) {
    console.error('Error processing image:', error);
    res.status(500).json({ error: "Error processing image" });
  }
}