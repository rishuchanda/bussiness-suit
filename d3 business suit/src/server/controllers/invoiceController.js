import { PrismaClient } from '@prisma/client';
import { generatePdf } from '../services/pdfGenerator.js';
import { calculateTotals } from '../utils/calc.js';

const prisma = new PrismaClient();

export const getInvoices = async (req, res) => {
  try {
    const invoices = await prisma.invoice.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const getInvoiceById = async (req, res) => {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { items: true, project: true },
    });
    if (invoice) {
      res.json(invoice);
    } else {
      res.status(404).json({ message: 'Invoice not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const createInvoice = async (req, res) => {
    const { items, ...invoiceData } = req.body;
    const { subtotal, tax, total } = calculateTotals(items, invoiceData.discount, invoiceData.taxRate);

    try {
        const newInvoice = await prisma.invoice.create({
            data: {
                ...invoiceData,
                subtotal,
                tax,
                total,
                items: {
                    create: items.map(item => ({ ...item, amount: item.quantity * item.rate }))
                }
            },
            include: { items: true }
        });
        res.status(201).json(newInvoice);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error });
    }
};

export const updateInvoice = async (req, res) => {
    const { items, ...invoiceData } = req.body;
    const { subtotal, tax, total } = calculateTotals(items, invoiceData.discount, invoiceData.taxRate);

    try {
        const updatedInvoice = await prisma.invoice.update({
            where: { id: parseInt(req.params.id) },
            data: {
                ...invoiceData,
                subtotal,
                tax,
                total,
                items: {
                    deleteMany: {},
                    create: items.map(item => ({ ...item, amount: item.quantity * item.rate }))
                }
            },
            include: { items: true }
        });
        res.json(updatedInvoice);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error });
    }
};

export const deleteInvoice = async (req, res) => {
  try {
    await prisma.invoice.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Invoice deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};

export const generateInvoicePDF = async (req, res) => {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { items: true, project: { include: { client: true } } },
    });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // TODO: Select template based on project type
    const templateName = 'wedding-invoice'; // default for now

    const pdfBuffer = await generatePdf(templateName, invoice);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': pdfBuffer.length,
      'Content-Disposition': `attachment; filename=${invoice.invoiceNumber}.pdf`,
    });

    res.send(pdfBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to generate PDF', error });
  }
};
