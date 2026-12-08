module.exports = (error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(error.errors).map((item) => item.message),
    })
  }
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Duplicate value',
      field: Object.keys(error.keyValue || {})[0],
    })
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid MongoDB ObjectId' })
  }
  console.error(error)
  res.status(error.status || 500).json({ success: false, message: error.message || 'Internal server error' })
}
