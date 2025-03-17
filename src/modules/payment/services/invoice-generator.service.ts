import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';
import { generateInvoiceHTML } from '../templates/invoice.template';
import { IPayment } from '../interfaces/payment.interface';

@Injectable()
export class InvoiceGeneratorService {
  async generateInvoice(data: {
    payment: IPayment;
    serviceDetails: IPayment['planId'];
    customerDetails: {
      name: string;
      phone: string;
      email: string;
    };
  }): Promise<Buffer> {
    const html = await generateInvoiceHTML({
      ...data,
    });

    // console.log(html); // Log the generated HTML

    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-software-rasterizer',
        '--disable-extensions',
        '--disable-web-security', // Add this line
      ],
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
    });

    try {
      const page = await browser.newPage();

      // Wait for all network requests to finish (including the image)
      await page.setContent(html, {
        waitUntil: 'networkidle0', // Wait until there are no more than 0 network connections for at least 500ms
      });
      // await page.evaluate(() => {
      //   document.body.style.backgroundImage =
      //     "url('https://storage.googleapis.com/apt-bkt/uploads/temp/1741759729095-invoice-bg.png')";
      //   document.body.style.backgroundSize = 'cover';
      // });

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '2px',
          right: '2px',
          bottom: '2px',
          left: '2px',
        },
      });

      // await page.screenshot({ path: 'debug.png', fullPage: true });
      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }
}
export default InvoiceGeneratorService;
