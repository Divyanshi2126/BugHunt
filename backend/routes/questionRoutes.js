import {Router} from 'express';
import {listQuestions,getQuestion,nextQuestion,createQuestion,updateQuestion,deleteQuestion} from '../controllers/questionController.js';
import {protect} from '../middleware/authMiddleware.js'; import {adminOnly} from '../middleware/adminMiddleware.js';
const router=Router(); router.get('/',listQuestions); router.get('/next',protect,nextQuestion); router.post('/',protect,adminOnly,createQuestion); router.put('/:id',protect,adminOnly,updateQuestion); router.delete('/:id',protect,adminOnly,deleteQuestion); router.get('/:id',getQuestion); export default router;
