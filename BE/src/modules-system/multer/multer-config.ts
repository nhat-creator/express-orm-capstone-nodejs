import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), 'public', 'images'));
  },
  filename: function (req, file, cb) {
    console.log({ file });
    const fileExt = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'local' + '-' + uniqueSuffix + fileExt);
  },
});

export { storage };
