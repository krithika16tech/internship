const logger = (req, res, next) => {
    console.log("LOGGER MIDDLEWARE EXECUTED!");

    console.log("Request URL:", req.originalUrl);
    console.log("Request Method:", req.method);
    
    next();
};
console.log("LOGGER MIDDLEWARE LOADED!");

module.exports = logger;