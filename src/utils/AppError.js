// Error terkontrol: dikirim ke klien dengan status dan pesan yang jelas.
class AppError extends Error {
  constructor(status, message, errors = null, code = null) {
    super(message);
    this.status = status;
    this.errors = errors; // [{ field, message }]
    this.code = code;     // mis. TOKEN_EXPIRED
    this.isAppError = true;
  }
}

module.exports = AppError;
