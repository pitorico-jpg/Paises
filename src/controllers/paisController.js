const service = require('../services/paisService');

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

const list = asyncHandler(async (req, res) => {
  const data = await service.list(req.query.q);
  res.json({ data });
});

const get = asyncHandler(async (req, res) => {
  const data = await service.get(req.params.id);
  res.json({ data });
});

const create = asyncHandler(async (req, res) => {
  const data = await service.create(req.body);
  res.status(201).json({ data });
});

const update = asyncHandler(async (req, res) => {
  const data = await service.update(req.params.id, req.body);
  res.json({ data });
});

const remove = asyncHandler(async (req, res) => {
  await service.remove(req.params.id);
  res.status(204).end();
});

module.exports = { create, get, list, remove, update };