import { Router } from 'express';
import multer from 'multer';
import {
  chat,
  createConversation,
  deleteConversation,
  listConversations,
  listMessages
} from '../controllers/chatController.js';
import { listKnowledge, searchKnowledge, uploadKnowledge } from '../controllers/knowledgeController.js';
import { getMemory } from '../controllers/memoryController.js';

const upload = multer({ dest: 'uploads/' });
export const router = Router();

router.get('/health', (_req, res) => res.json({ ok: true }));
router.get('/conversations', listConversations);
router.post('/conversations', createConversation);
router.delete('/conversations/:id', deleteConversation);
router.get('/conversations/:id/messages', listMessages);
router.post('/chat', chat);
router.get('/knowledge', listKnowledge);
router.post('/upload', upload.single('file'), uploadKnowledge);
router.post('/search', searchKnowledge);
router.get('/memory', getMemory);
