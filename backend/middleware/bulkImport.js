const multer = require('multer')

const fileFilter = (req, file, cb) => {
  cb(null, file.mimetype === 'text/csv' || file.originalname.toLowerCase().endsWith('.csv'))
}

module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB — metadata only
  fileFilter,
})
