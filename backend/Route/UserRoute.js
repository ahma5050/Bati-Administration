import express from 'express'
import { signup, login, logout, updetProfile, updatePassword, forgetPassword, resetPassword, googleSignin, getUsers, getShareContacts, updateUserRole, updateUserProfile, deleteUser, verifyUserAccount, getVerificationPublicKey, provisionPersonnel, suspendUserAccount, getCurrentUserSession } from '../Controller/UserController.js'
import { upload } from '../Middleware/upload.js';
import { verifyToken } from '../Utils/veriyUser.js';
import { requireRole } from '../Middleware/rbacMiddleware.js';
const UserRouter = express.Router()

UserRouter.post('/signup', signup);
UserRouter.post('/register', signup);
UserRouter.post('/login', login);
UserRouter.post('/logout', logout);
UserRouter.get('/me', verifyToken, getCurrentUserSession);
UserRouter.get('/share-contacts', verifyToken, getShareContacts);
UserRouter.get('/verification-public-key', getVerificationPublicKey);
UserRouter.put('/updatePassword/:userId', verifyToken, updatePassword);
UserRouter.put('/updetProfile/:userId', verifyToken, upload.single('profilepic'), updetProfile);
UserRouter.put('/forgetpassword', forgetPassword);
UserRouter.put('/reset-password/:token', resetPassword);
UserRouter.post('/googleSignin', googleSignin);
UserRouter.get('/getusers', verifyToken, requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { enforceSectorMatch: false }), getUsers);
UserRouter.put('/update-role/:userId', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), updateUserRole);
UserRouter.post('/verify-account/:userId', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), verifyUserAccount);
UserRouter.post('/provision-personnel', verifyToken, requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { enforceSectorMatch: false }), provisionPersonnel);
UserRouter.patch('/suspend/:userId', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), suspendUserAccount);
UserRouter.put('/update-profile/:id', verifyToken, requireRole(['SUPER_ADMIN', 'SECTOR_ADMIN'], { enforceSectorMatch: false }), updateUserProfile);
UserRouter.delete('/delete/:id', verifyToken, requireRole(['SUPER_ADMIN'], { enforceSectorMatch: false }), deleteUser);
export default UserRouter;


/*
since upload=multer
single is multer methods that filter the data and file and put to file to file and data to req
 it find the file name profilepic upload.single('profilepic')
  then when it get it uplod chck the size and if it pass it call storage wth this argument req, file, cb  by seting file to file userName and email to req 
*/

