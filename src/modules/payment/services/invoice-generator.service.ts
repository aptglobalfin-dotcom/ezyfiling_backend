import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';
import { generateInvoiceHTML } from '../templates/invoice.template';

@Injectable()
export class InvoiceGeneratorService {
  async generateInvoice(payment: any): Promise<Buffer> {
    const html = generateInvoiceHTML({
      payment,
      serviceDetails: payment.planId.service,
    });

    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-software-rasterizer',
        '--disable-extensions',
      ],
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html);

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px',
        },
      });

      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }
}
export default InvoiceGeneratorService;
