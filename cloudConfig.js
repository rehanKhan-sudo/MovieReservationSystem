// const cloudinary = require("cloudinary").v2;
// const {CloudinaryStorage} = require("multer-storage-cloudinary");
// const multer = require('multer');


// cloudinary.config({
//   cloud_name:process.env.CLOUD_NAME,
//   api_key:process.env.CLOUD_API_KEY,
//   api_secret:process.env.CLOUD_API_SECRET
// })
// // cloudinary.config({
// //   cloud_name:"dp44jf6ba",
// //   api_key:"241739176372496",
// //   api_secret:"AiQ1jKxlaeXr-aMmQT7Qj-k3t48"
// // })

// const storage = new CloudinaryStorage({
//   cloudinary:cloudinary,
//   params:{
//     folder:"MRS",
//     allowedFormats:["png","jpg","jpeg","pdf"],
//   },
// })

// const upload = multer({ storage });


// module.exports=  upload;

// //Multer
// const storage = multer.diskStorage({
//   destination : function (req,file,cb){
//     cb(null,"./upload")
//   },
//   filename:function(req,file,cb){
//     crypto.randomBytes(12,function(err,bytes){
//       const fn = bytes.toString("hex" +path.extnamme(file.originalname))
//       cb(null,fn)
//     })
//   }
// })
// const upload = multer({storage:storage});