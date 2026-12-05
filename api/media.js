const proxy = require('../lib/hadassa-api-proxy');
module.exports = (req, res) => {
  const action = req.query && req.query.action;
  if (action && !['sign', 'save', 'apply'].includes(action)) return res.status(404).json({ error: 'Opération média inconnue.' });
  return proxy(req, res, action ? 'media/' + action : 'media');
};