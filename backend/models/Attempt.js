import mongoose from 'mongoose';
const attemptSchema = new mongoose.Schema({ user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true}, question:{type:mongoose.Schema.Types.ObjectId,ref:'Question',required:true}, startedAt:{type:Date,default:Date.now}, endedAt:Date, status:{type:String,enum:['in-progress','completed'],default:'in-progress'}, score:{type:Number,default:0}, passedTests:{type:Number,default:0}, totalTests:{type:Number,default:0}, suspiciousEvents:{type:Number,default:0} },{timestamps:true});
attemptSchema.index({user:1,status:1});
export default mongoose.model('Attempt',attemptSchema);
