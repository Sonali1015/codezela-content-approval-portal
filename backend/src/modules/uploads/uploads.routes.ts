import crypto from "crypto";
import fs from "fs";
import path from "path";
import { Router } from "express";
import multer from "multer";
import { requireAdmin } from "../../middleware/auth.middleware";
import { AppError } from "../../utils/app-error";

export const uploadsRouter = Router();
uploadsRouter.use(requireAdmin);

export const PRIVATE_STORAGE_DIR = path.resolve(process.cwd(), "storage");
if (!fs.existsSync(PRIVATE_STORAGE_DIR)) {
  fs.mkdirSync(PRIVATE_STORAGE_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, PRIVATE_STORAGE_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES[file.mimetype] || "";
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES[file.mimetype]) {
      cb(
        new AppError(
          "Unsupported file type. Allowed: JPG, PNG, WebP, GIF, MP4, WebM, MOV.",
          400,
          "INVALID_FILE_TYPE"
        )
      );
      return;
    }
    cb(null, true);
  },
});

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

uploadsRouter.post("/", upload.array("files", 10), (req, res, next) => {
  try {
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files || files.length === 0) {
      throw new AppError("Please select at least one file to upload.", 400, "NO_FILES");
    }

    const assets = files.map((file) => ({
      storageKey: file.filename,
      fileName: path.basename(file.originalname),
      mimeType: file.mimetype,
      fileSizeBytes: file.size,
      fileSizeLabel: formatFileSize(file.size),
      url: `/api/admin/uploads/${file.filename}`,
    }));

    res.status(201).json({ success: true, data: { assets } });
  } catch (err) {
    next(err);
  }
});

uploadsRouter.get("/:storageKey", (req, res, next) => {
  try {
    const storageKey = path.basename(String(req.params.storageKey));
    if (!/^[a-zA-Z0-9._-]+$/.test(storageKey)) {
      throw new AppError("Invalid storage key.", 400, "INVALID_STORAGE_KEY");
    }

    const filePath = path.join(PRIVATE_STORAGE_DIR, storageKey);
    if (!fs.existsSync(filePath)) {
      throw new AppError("File not found.", 404, "FILE_NOT_FOUND");
    }

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.sendFile(filePath);
  } catch (err) {
    next(err);
  }
});
