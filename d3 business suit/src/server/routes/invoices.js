import express from 'express';
import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  generateInvoicePDF
} from '../controllers/invoiceController.js';
import { protect, admin } from '../middlewares/auth.js';

const router = express.Router();

router.route('/').get(protect, getInvoices).post(protect, createInvoice);
router
  .route('/:id')
  .get(protect, getInvoiceById)
  .put(protect, updateInvoice)
  .delete(protect, deleteInvoice);

router.get('/:id/generate-pdf', protect, generateInvoicePDF);

export default router;
