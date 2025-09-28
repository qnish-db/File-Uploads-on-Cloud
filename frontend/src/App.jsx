import React, { useState } from "react";

const FileUploader = () => {
  const [file, setFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    validateFile(selectedFile);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const droppedFile = event.dataTransfer.files[0];
    validateFile(droppedFile);
  };

  const validateFile = (selectedFile) => {
    setError(null);
    setUploadResult(null);
    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      setError("Only PDF files are allowed");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be under 5MB");
      return;
    }

    setFile(selectedFile);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      console.log("📥 Frontend received:", result);
      console.log("📊 Metadata:", result.metadata);
      console.log("📏 Size value:", result.metadata?.size);

      setUploadResult(result);
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const formatSize = (bytes) => {
    const mb = bytes / (1024 * 1024);
    return mb < 1 ? Math.round(bytes / 1024) + "KB" : mb.toFixed(1) + "MB";
  };

  const handleReset = () => {
    setFile(null);
    setError(null);
    setUploadResult(null);
  };

  return (
    <div className="app">
      <div className="uploader">
        <div className="title">
          Drop
          <div className="limit">PDF • 5MB max</div>
        </div>

        {uploadResult ? (
          <div className="success-info">
            <div className="success-message">
              <div className="success-icon">✓</div>
              <div className="success-text">Upload Complete!</div>
            </div>
            <div className="metadata-section">
              <div className="metadata-row">
                <span className="metadata-label">File:</span>
                <span className="metadata-value">{uploadResult.metadata.filename}</span>
              </div>
              <div className="metadata-row">
                <span className="metadata-label">Size:</span>
                <span className="metadata-value">{uploadResult.metadata.size}</span>
              </div>
              <div className="metadata-row">
                <span className="metadata-label">Uploaded:</span>
                <span className="metadata-value">{new Date(uploadResult.metadata.uploadedAt).toLocaleString()}</span>
              </div>
            </div>
            <div className="download-section">
              <a 
                href={uploadResult.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="download-link"
              >
                View File
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  width={16}
                  height={16}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
              </a>
            </div>
            <button onClick={handleReset} className="reset-btn">
              Upload Another File
            </button>
          </div>
        ) : file ? (
          <div className="file-info">
            <div className="file-row">
              <div className="file-details">
                <div className="file-name">{file.name}</div>
                <div className="file-size">{formatSize(file.size)}</div>
              </div>
              <button
                onClick={() => {
                  setFile(null);
                  setError(null);
                }}
                className="clear"
              >
                ×
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`drop-zone ${isDragOver ? "active" : ""}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <input
              type="file"
              onChange={handleFileChange}
              id="file-input"
              hidden
            />
            <label htmlFor="file-input" className="upload-trigger">
              <div className="upload-box group">
                <div className="icon-box">
                  <svg
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeWidth={2}
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 24 24"
                    width={20}
                    height={20}
                  >
                    <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
                    <path d="M7 9l5 -5l5 5" />
                    <path d="M12 4l0 12" />
                  </svg>
                </div>
                <div className="hover-box" />
              </div>
              <div className="upload-text">
                Drop files or <span>browse</span>
              </div>
            </label>
          </div>
        )}

        {error && <div className="error">{error}</div>}

        {!uploadResult && (
          <button
            className={`upload-btn ${!file || uploading ? "disabled" : ""}`}
            onClick={handleUpload}
            disabled={!file || uploading}
          >
            <div className="btn-bg" />
            <div className="btn-text">
              {uploading ? (
                <>
                  <div className="loading" />
                  Uploading
                </>
              ) : (
                <>
                  Upload
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 53 58"
                    height={12}
                    width={12}
                  >
                    <path
                      strokeWidth={9}
                      stroke="currentColor"
                      d="M44.25 36.3612L17.25 51.9497C11.5833 55.2213 4.5 51.1318 4.50001 44.5885L4.50001 13.4115C4.50001 6.86824 11.5833 2.77868 17.25 6.05033L44.25 21.6388C49.9167 24.9104 49.9167 33.0896 44.25 36.3612Z"
                    />
                  </svg>
                </>
              )}
            </div>
          </button>
        )}
      </div>

      <style jsx>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap");

        .app {
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000;
          font-family: "Inter", sans-serif;
          font-weight: 600;
        }

        .uploader {
          background: #0a0a0a;
          border: 1px solid #1a1a1a;
          border-radius: 16px;
          padding: 48px;
          width: 380px;
          max-width: calc(100vw - 40px);
        }

        .title {
          color: #fff;
          font-size: 42px;
          font-weight: 800;
          text-align: center;
          margin-bottom: 40px;
          letter-spacing: -0.04em;
        }

        .limit {
          color: #555;
          font-size: 13px;
          font-weight: 500;
          margin-top: 8px;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }

        .drop-zone {
          border: 2px dashed #2a2a2a;
          border-radius: 12px;
          padding: 40px 20px;
          text-align: center;
          margin-bottom: 32px;
          transition: border-color 0.2s;
        }

        .drop-zone.active {
          border-color: #444;
        }

        .upload-trigger {
          cursor: pointer;
          display: block;
        }

        .upload-box {
          position: relative;
          width: 80px;
          height: 80px;
          margin: 0 auto 20px;
        }

        .icon-box {
          position: relative;
          z-index: 2;
          background: #1a1a1a;
          border: 1px solid #333;
          width: 80px;
          height: 80px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #888;
          transition: all 0.3s ease;
        }

        .hover-box {
          position: absolute;
          inset: 0;
          border: 2px dashed #444;
          border-radius: 8px;
          opacity: 0;
          transition: opacity 0.3s;
        }

        .group:hover .icon-box {
          transform: translate(20px, -20px);
          border-color: #444;
        }

        .group:hover .hover-box {
          opacity: 1;
        }

        .upload-text {
          color: #aaa;
          font-size: 15px;
          font-weight: 500;
        }

        .upload-text span {
          color: #fff;
          font-weight: 700;
        }

        .file-info {
          margin-bottom: 32px;
        }

        .file-row {
          background: #0f0f0f;
          border: 1px solid #222;
          border-radius: 8px;
          padding: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .file-details {
          flex: 1;
          min-width: 0;
        }

        .file-name {
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          letter-spacing: -0.01em;
        }

        .file-size {
          color: #666;
          font-size: 13px;
          font-weight: 500;
        }

        .clear {
          background: none;
          border: none;
          color: #666;
          cursor: pointer;
          font-size: 20px;
          padding: 4px 8px;
          border-radius: 4px;
          transition: color 0.2s;
        }

        .clear:hover {
          color: #fff;
        }

        .success-info {
          margin-bottom: 32px;
        }

        .success-message {
          background: #0a140a;
          border: 1px solid #1a3d1a;
          border-radius: 8px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .success-icon {
          background: #22c55e;
          color: #fff;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .success-text {
          color: #22c55e;
          font-size: 15px;
          font-weight: 700;
          letter-spacing: -0.01em;
        }

        .metadata-section {
          background: #0f0f0f;
          border: 1px solid #222;
          border-radius: 8px;
          padding: 16px 20px;
          margin-bottom: 20px;
        }

        .metadata-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .metadata-row:last-child {
          margin-bottom: 0;
        }

        .metadata-label {
          color: #666;
          font-size: 13px;
          font-weight: 500;
        }

        .metadata-value {
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          text-align: right;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 200px;
        }

        .download-section {
          margin-bottom: 24px;
        }

        .download-link {
          background: #0f0f0f;
          border: 1px solid #333;
          border-radius: 8px;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #fff;
          text-decoration: none;
          font-size: 15px;
          font-weight: 600;
          transition: all 0.2s;
          letter-spacing: -0.01em;
        }

        .download-link:hover {
          background: #1a1a1a;
          border-color: #444;
          transform: translateY(-1px);
        }

        .reset-btn {
          width: 100%;
          height: 48px;
          border: 1px solid #333;
          border-radius: 8px;
          background: transparent;
          color: #aaa;
          cursor: pointer;
          font-size: 15px;
          font-weight: 600;
          transition: all 0.2s;
          letter-spacing: -0.01em;
        }

        .reset-btn:hover {
          background: #0f0f0f;
          color: #fff;
          border-color: #444;
        }

        .error {
          background: #0f0808;
          border: 1px solid #2a1a1a;
          border-radius: 8px;
          padding: 16px 20px;
          margin-bottom: 24px;
          color: #ff6b6b;
          font-size: 14px;
          font-weight: 600;
          text-align: center;
          letter-spacing: -0.01em;
        }

        .upload-btn {
          width: 140px;
          height: 48px;
          margin: 0 auto;
          display: block;
          border: none;
          border-radius: 8px;
          background: linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 100%);
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: all 0.2s;
        }

        .upload-btn:hover:not(.disabled) {
          background: linear-gradient(180deg, #333 0%, #222 100%);
        }

        .upload-btn.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-bg {
          position: absolute;
          inset: 1px;
          background: linear-gradient(180deg, #0f0f0f 0%, #0a0a0a 100%);
          border-radius: 7px;
        }

        .btn-text {
          position: relative;
          z-index: 1;
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          letter-spacing: -0.01em;
        }

        .loading {
          width: 12px;
          height: 12px;
          border: 2px solid #333;
          border-top: 2px solid #fff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export default FileUploader;