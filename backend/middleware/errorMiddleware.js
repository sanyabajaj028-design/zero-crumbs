const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log to console for dev trace
  console.error(err.stack);

  // Mongoose bad ObjectId structure
  if (err.name === 'CastError') {
    const message = `Resource not found with requested payload footprint`;
    error = { message };
    return res.status(404).json({ success: false, error: message });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered; uniqueness violation';
    error = { message };
    return res.status(400).json({ success: false, error: message });
  }

  // Mongoose structural schema validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message };
    return res.status(400).json({ success: false, error: message });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    error: error.message || 'Fatal Core Server Error'
  });
};

module.exports = errorHandler;
