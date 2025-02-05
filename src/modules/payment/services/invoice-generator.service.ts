import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';
import { generateInvoiceHTML } from '../templates/invoice.template';

@Injectable()
export class InvoiceGeneratorService {
  async generateInvoice(payment: any): Promise<Buffer> {
    const html = generateInvoiceHTML({
      payment,
      serviceDetails: payment.planId.service
    });

    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(html);
    
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });

    await browser.close();
    return Buffer.from(pdf);
  }
}
export default InvoiceGeneratorService;