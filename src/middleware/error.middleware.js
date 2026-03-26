const errorHandler = (err, req, res, next) => {
    // If the error has a status code, use it; otherwise, use 500 (Server Error)
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    
    res.status(statusCode).json({
        success: false,
        message: err.message,
        // Show the stack trace only in development mode so you can debug
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

module.exports = { errorHandler };