// Format respons sukses seragam: { success, message, data }
exports.success = (res, data = null, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });
