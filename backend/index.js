import express from "express";
import multer from "multer";
import cors from "cors";
import dotenv from "dotenv";
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

dotenv.config();
const app = express();
app.use(cors());

// In-memory storage for upload metadata (in production, use a database)
const uploadHistory = [];

// Multer config: 5 MB limit, PDF only
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed"));
    }
    cb(null, true);
  }
});

// AWS S3 client
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

// Upload route
app.post("/upload", (req, res) => {
  upload.single("file")(req, res, async (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "File too large. Max size is 5 MB." });
      }
      return res.status(400).json({ error: err.message });
    }

    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const key = Date.now() + "-" + file.originalname;

      // Upload to S3
      const putCommand = new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      });
      await s3.send(putCommand);

      // Generate signed URL valid for 1h
      const getCommand = new GetObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
      });
      const signedUrl = await getSignedUrl(s3, getCommand, { expiresIn: 3600 });

      // Create metadata object
      const metadata = {
        id: Date.now().toString(),
        filename: file.originalname,
        s3Key: key,
        mimetype: file.mimetype,
        size: file.size,
        sizeKB: Math.round(file.size / 1024),
        uploadedAt: new Date().toISOString(),
        uploaderIP: req.ip,
        userAgent: req.get('User-Agent') || 'Unknown',
        bucket: process.env.AWS_BUCKET_NAME,
        region: process.env.AWS_REGION,
        urlExpiresAt: new Date(Date.now() + 3600 * 1000).toISOString()
      };

      // Store metadata in memory (use database in production)
      uploadHistory.push(metadata);

      // Log detailed metadata
      console.log("📁 File Upload Complete");
      console.log("========================");
      console.log(`📄 File: ${metadata.filename}`);
      console.log(`🔑 S3 Key: ${metadata.s3Key}`);
      console.log(`📊 Size: ${metadata.sizeKB} KB`);
      console.log(`🕐 Uploaded: ${metadata.uploadedAt}`);
      console.log(`🌐 IP: ${metadata.uploaderIP}`);
      console.log(`🔗 URL Expires: ${metadata.urlExpiresAt}`);
      console.log(`📋 Total Uploads: ${uploadHistory.length}`);
      console.log("========================\n");

      // Return the signed URL and relevant metadata to client
      const responseData = { 
        url: signedUrl, 
        metadata: {
          filename: metadata.filename,
          size: file.size > 1024 * 1024 ? 
            (file.size / (1024 * 1024)).toFixed(1) + " MB" : 
            Math.round(file.size / 1024) + " KB",
          uploadedAt: metadata.uploadedAt,
          expiresAt: metadata.urlExpiresAt
        }
      };

      console.log("📤 Response being sent to frontend:", JSON.stringify(responseData, null, 2));
      
      res.json(responseData);

    } catch (e) {
      console.error("❌ Upload error:", e);
      res.status(500).json({ error: "Server error during upload" });
    }
  });
});

// Route to get upload history (for admin purposes)
app.get("/uploads", (req, res) => {
  res.json({
    totalUploads: uploadHistory.length,
    uploads: uploadHistory.map(upload => ({
      id: upload.id,
      filename: upload.filename,
      size: upload.sizeKB + " KB",
      uploadedAt: upload.uploadedAt,
      uploaderIP: upload.uploaderIP
    }))
  });
});

// Route to get specific upload metadata
app.get("/uploads/:id", (req, res) => {
  const upload = uploadHistory.find(u => u.id === req.params.id);
  if (!upload) {
    return res.status(404).json({ error: "Upload not found" });
  }
  res.json(upload);
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running on port ${PORT}`);
  console.log(`📊 Upload history endpoint: http://localhost:${PORT}/uploads`);
});