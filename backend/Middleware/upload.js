import fs from 'fs';
import multer from 'multer';
import path from 'path';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Configure local storage (or memory storage for Cloudinary / AWS S3)
// storage is varible contain method  multer.diskStorage() this caled by upload to create distnation where file to be saved and filename file to be saved in distnation whan it finish it give the value back to upload instance or object of multer act as multer

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOAD_DIR); // Ensure the 'uploads' folder exists
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image and video files are allowed!'), false);
    }
};

//once applod intialized it completly act as multter, upload now has all properti of multer it can acces multer method and other property
// first upload server chck the size if it pass then upload call storage with argument req, file, cb then
// cb has tow argument cb(error, folder) call back function make actions when they finish tell the upload tell i have finished my work here is the oput put means here is distnation and here is filename then uploa save the image or file with this distnation with this file name to harddisk storage
//then upload automaticaly put the data and file togsther to req stope and finsh working the controller continue no code visible thst show when multer set the data and file to req then to controller
//So when you say "Multer" or "upload" in this context, you are talking about the exact same system doing the heavy lifting of saving files and filling up req.file and req.body.
export const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 100 * 1024 * 1024 } // 5MB limits
});








