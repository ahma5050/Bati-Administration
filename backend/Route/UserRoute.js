import express from 'express'
import { signup, login, logout, updetProfile, updatePassword, forgetPassword, resetPassword, googleSignin, getUsers, updateUserRole, updateUserProfile, deleteUser } from '../Controller/UserController.js'
import { upload } from '../Middleware/upload.js';
import { verifyToken } from '../Utils/veriyUser.js';
const UserRouter = express.Router()

UserRouter.post('/signup', signup);
UserRouter.post('/login', login);
UserRouter.post('/logout', logout);
UserRouter.put('/updatePassword/:userId', updatePassword);
UserRouter.put('/updetProfile/:userId', upload.single('profilepic'), updetProfile);
UserRouter.put('/forgetpassword', forgetPassword);
UserRouter.put('/reset-password/:token', resetPassword);
UserRouter.post('/googleSignin', googleSignin);
UserRouter.get('/getusers', verifyToken, getUsers);
UserRouter.put('/update-role/:userId', verifyToken, updateUserRole);
UserRouter.put('/update-profile/:id', verifyToken, updateUserProfile);
UserRouter.delete('/delete/:id', verifyToken, deleteUser);
export default UserRouter;


/*
since upload=multer
single is multer methods that filter the data and file and put to file to file and data to req
 it find the file name profilepic upload.single('profilepic')
  then when it get it uplod chck the size and if it pass it call storage wth this argument req, file, cb  by seting file to file userName and email to req 
*/

