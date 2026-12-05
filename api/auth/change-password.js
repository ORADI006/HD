const proxy = require('../../lib/hadassa-api-proxy');
module.exports = (req, res) => proxy(req, res, 'auth/change-password');