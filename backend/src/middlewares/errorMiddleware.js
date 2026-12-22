// Handle requests to routes that do not exist
const notFoundMiddleware = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

// Centralized server error handler
const errorMiddleware = (err, req, res, next) => {
  console.error("Server Error:", err.message);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error. Please try again later."
        : err.message,
  });
};

module.exports = {
  notFoundMiddleware,
  errorMiddleware,
};