import { UploadedFile } from "express-fileupload";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { ApiError } from "../utils/ApiError";

// Allowed file types for KYC documents
const ALLOWED_MIME_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

// Maximum file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Upload directory
const UPLOAD_DIR = path.join(__dirname, "../../../uploads/kyc-documents");

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Validate uploaded file
 */
export const validateFile = (file: UploadedFile): void => {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
        throw ApiError.badRequest(
            `File size exceeds maximum limit of ${
                MAX_FILE_SIZE / 1024 / 1024
            }MB`
        );
    }

    // Check file type
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        throw ApiError.badRequest(
            "Invalid file type. Allowed types: JPEG, PNG, GIF, PDF, DOC, DOCX"
        );
    }
};

/**
 * Upload file to server
 */
export const uploadFile = async (
    file: UploadedFile,
    borrowerId: string
): Promise<{ filePath: string; fileName: string }> => {
    // Validate file
    validateFile(file);

    // Create borrower-specific directory
    const borrowerDir = path.join(UPLOAD_DIR, borrowerId);
    if (!fs.existsSync(borrowerDir)) {
        fs.mkdirSync(borrowerDir, { recursive: true });
    }

    // Generate unique filename
    const fileExtension = path.extname(file.name);
    const uniqueFileName = `${uuidv4()}${fileExtension}`;
    const filePath = path.join(borrowerDir, uniqueFileName);

    // Move file to destination
    await file.mv(filePath);

    return {
        filePath: path.relative(UPLOAD_DIR, filePath),
        fileName: file.name,
    };
};

/**
 * Delete file from server
 */
export const deleteFile = (relativePath: string): void => {
    const fullPath = path.join(UPLOAD_DIR, relativePath);

    if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
    }
};

/**
 * Get file full path
 */
export const getFilePath = (relativePath: string): string => {
    return path.join(UPLOAD_DIR, relativePath);
};

/**
 * Check if file exists
 */
export const fileExists = (relativePath: string): boolean => {
    const fullPath = path.join(UPLOAD_DIR, relativePath);
    return fs.existsSync(fullPath);
};
