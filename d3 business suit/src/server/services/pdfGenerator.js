import puppeteer from 'puppeteer';
import fs from 'fs/promises';
import path from 'path';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
}

export const generatePdf = async (templateName, data) => {
    const templatePath = path.resolve(process.cwd(), `src/server/templates/${templateName}.html`);
    let html = await fs.readFile(templatePath, 'utf-8');

    // Basic templating
    html = html.replace(/{{invoiceNumber}}/g, data.invoiceNumber)
             .replace(/{{issueDate}}/g, new Date(data.issueDate).toLocaleDateString('en-GB'))
             .replace(/{{dueDate}}/g, new Date(data.dueDate).toLocaleDateString('en-GB'))
             .replace(/{{clientName}}/g, data.clientName)
             .replace(/{{clientContact}}/g, data.clientContact)
             .replace(/{{subtotal}}/g, formatCurrency(data.subtotal))
             .replace(/{{discount}}/g, formatCurrency(data.discount))
             .replace(/{{tax}}/g, formatCurrency(data.tax))
             .replace(/{{total}}/g, formatCurrency(data.total))
             .replace(/{{amountReceived}}/g, formatCurrency(data.amountReceived))
             .replace(/{{pendingBalance}}/g, formatCurrency(data.total - data.amountReceived))
             .replace(/{{terms}}/g, data.terms);

    let itemsHtml = '';
    data.items.forEach(item => {
        itemsHtml += `<tr>
            <td>${item.serviceName}</td>
            <td>${item.description}</td>
            <td>${item.quantity}</td>
            <td>${formatCurrency(item.rate)}</td>
            <td>${formatCurrency(item.amount)}</td>
        </tr>`;
    });
    html = html.replace('{{items}}', itemsHtml);

    const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });

    await browser.close();
    return pdfBuffer;
};