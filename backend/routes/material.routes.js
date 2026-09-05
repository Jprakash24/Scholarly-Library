const router = require('express').Router()
const { getAll, getOne, create, update, remove, bulkCreate } = require('../controllers/material.controller')
const { protect, requireRole } = require('../middleware/auth')
const bulkImport = require('../middleware/bulkImport')

router.get('/', getAll)
router.get('/:id', getOne)
router.post('/', protect, requireRole('admin', 'superadmin'), create)
router.post('/bulk', protect, requireRole('admin', 'superadmin'), bulkImport.single('file'), bulkCreate)
router.patch('/:id', protect, requireRole('admin', 'superadmin'), update)
router.delete('/:id', protect, requireRole('superadmin'), remove)

module.exports = router
