function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return res.status(409).json({ message: `${field} is already in use` });
  }
  console.error(error);
  res.status(error.status || 500).json({
    message: error.status ? error.message : 'An unexpected server error occurred'
  });
}

module.exports = { notFound, errorHandler };
