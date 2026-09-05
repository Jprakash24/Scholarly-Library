const { parse } = require('csv-parse/sync')
const Material = require('../models/Material')

const VALID_KINDS = new Set(['book', 'notes', 'pyq'])

async function getAll(req, res, next) {
  try {
    const { kind, q, ids, page = 1, limit = 20 } = req.query
    const filter = {}
    if (kind && kind !== 'all') filter.kind = kind
    if (q) filter.$text = { $search: q }
    if (ids) {
      const { isValidObjectId } = require('mongoose')
      const idList = ids.split(',').filter(id => isValidObjectId(id.trim()))
      filter._id = { $in: idList }
    }

    const [materials, total] = await Promise.all([
      Material.find(filter)
        .populate('addedBy', 'name')
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .sort({ createdAt: -1 }),
      Material.countDocuments(filter),
    ])
    res.json({ materials, total, page: Number(page), pages: Math.ceil(total / limit) })
  } catch (err) {
    next(err)
  }
}

async function getOne(req, res, next) {
  try {
    const material = await Material.findById(req.params.id).populate('addedBy', 'name')
    if (!material) return res.status(404).json({ message: 'Material not found' })
    res.json(material)
  } catch (err) {
    next(err)
  }
}

async function create(req, res, next) {
  try {
    const material = await Material.create({ ...req.body, addedBy: req.user._id })
    res.status(201).json(material)
  } catch (err) {
    next(err)
  }
}

async function update(req, res, next) {
  try {
    const material = await Material.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('addedBy', 'name')
    if (!material) return res.status(404).json({ message: 'Material not found' })
    res.json(material)
  } catch (err) {
    next(err)
  }
}

async function remove(req, res, next) {
  try {
    const material = await Material.findByIdAndDelete(req.params.id)
    if (!material) return res.status(404).json({ message: 'Material not found' })
    res.json({ message: 'Material deleted' })
  } catch (err) {
    next(err)
  }
}

async function bulkCreate(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'No CSV file uploaded' })

    let rows
    try {
      rows = parse(req.file.buffer, { columns: true, skip_empty_lines: true, trim: true })
    } catch (err) {
      return res.status(400).json({ message: `Could not parse CSV: ${err.message}` })
    }
    if (rows.length === 0) return res.status(400).json({ message: 'CSV has no data rows' })

    const docs = []
    const failed = []

    rows.forEach((row, i) => {
      const rowNum = i + 2 // header is row 1
      const title = row.title?.trim()
      const kind = row.kind?.trim().toLowerCase()

      if (!title) return failed.push({ row: rowNum, reason: 'Missing title' })
      if (!VALID_KINDS.has(kind)) return failed.push({ row: rowNum, reason: `Invalid kind "${row.kind || ''}" (must be book, notes, or pyq)` })

      const copies = kind === 'book' ? Math.max(1, parseInt(row.totalCopies, 10) || 1) : 1
      docs.push({
        title,
        author: row.author?.trim() || '',
        kind,
        categoryLabel: row.categoryLabel?.trim() || '',
        description: row.description?.trim() || '',
        coverUrl: row.coverUrl?.trim() || '',
        fileUrl: row.fileUrl?.trim() || '',
        totalCopies: copies,
        availableCopies: copies,
        addedBy: req.user._id,
      })
    })

    const created = docs.length ? await Material.insertMany(docs, { ordered: false }) : []
    res.status(201).json({ createdCount: created.length, failedCount: failed.length, total: rows.length, failed })
  } catch (err) {
    next(err)
  }
}

module.exports = { getAll, getOne, create, update, remove, bulkCreate }
