import * as PDFDocument from 'pdfkit';
import * as QRCode from 'qrcode';

import * as archiver from 'archiver';
import { Response } from 'express';

import { Injectable } from '@nestjs/common';

import { TableEntity } from '../entities/table.entity';
import { QrService } from './qr.service';

@Injectable()
export class DownloadService {
  constructor(private readonly qrService: QrService) {}

  /**
   * Download QR code as PNG
   */
  async downloadQrCodePng(table: TableEntity, res: Response): Promise<void> {
    if (!table.qrToken) {
      throw new Error('QR code not generated for this table');
    }

    const url = this.qrService.generateQrUrl(table.qrToken);
    const buffer = await QRCode.toBuffer(url, {
      errorCorrectionLevel: 'H',
      width: 1024,
      margin: 4,
    });

    res.setHeader('Content-Type', 'image/png');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="table-${table.tableNumber}-qr.png"`,
    );
    res.send(buffer);
  }

  /**
   * Download QR code as PDF
   */
  async downloadQrCodePdf(table: TableEntity, res: Response): Promise<void> {
    if (!table.qrToken) {
      throw new Error('QR code not generated for this table');
    }

    const url = this.qrService.generateQrUrl(table.qrToken);
    const qrDataUrl = await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'H',
      width: 512,
      margin: 4,
    });

    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="table-${table.tableNumber}-qr.pdf"`,
    );

    doc.pipe(res);

    // Title
    doc.fontSize(24).text('Smart Restaurant', { align: 'center' });
    doc.moveDown(0.5);

    // Table number
    doc.fontSize(36).text(`Table ${table.tableNumber}`, { align: 'center' });
    doc.moveDown(1);

    // QR Code (centered)
    const qrSize = 300;
    const xPosition = (doc.page.width - qrSize) / 2;
    doc.image(qrDataUrl, xPosition, doc.y, { width: qrSize });
    doc.moveDown(10);

    // Instruction text
    doc.fontSize(18).text('Scan to Order', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(12).text('Point your camera at the QR code to view our menu', {
      align: 'center',
    });

    // Table details
    doc.moveDown(2);
    doc.fontSize(10).fillColor('#666');
    if (table.capacity) {
      doc.text(`Capacity: ${table.capacity} seats`, { align: 'center' });
    }
    if (table.location) {
      doc.text(`Location: ${table.location}`, { align: 'center' });
    }

    doc.end();
  }

  /**
   * Download all QR codes as ZIP
   */
  async downloadAllQrCodesZip(tables: TableEntity[], res: Response): Promise<void> {
    const archive = archiver('zip', { zlib: { level: 9 } });

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="all-table-qr-codes.zip"');

    archive.pipe(res);

    for (const table of tables) {
      if (table.qrToken) {
        try {
          const url = this.qrService.generateQrUrl(table.qrToken);
          const buffer = await QRCode.toBuffer(url, {
            errorCorrectionLevel: 'H',
            width: 1024,
            margin: 4,
          });

          archive.append(buffer, { name: `table-${table.tableNumber}.png` });
        } catch (error) {
          console.error(`Failed to generate QR for table ${table.id}:`, error);
        }
      }
    }

    await archive.finalize();
  }

  /**
   * Download all QR codes as single PDF
   */
  async downloadAllQrCodesPdf(tables: TableEntity[], res: Response): Promise<void> {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="all-tables-qr-codes.pdf"');

    doc.pipe(res);

    for (let i = 0; i < tables.length; i++) {
      const table = tables[i];

      if (table.qrToken) {
        try {
          const url = this.qrService.generateQrUrl(table.qrToken);
          const qrDataUrl = await QRCode.toDataURL(url, {
            errorCorrectionLevel: 'H',
            width: 512,
            margin: 4,
          });

          // Add new page for each table (except first)
          if (i > 0) {
            doc.addPage();
          }

          // Title
          doc.fontSize(24).text('Smart Restaurant', { align: 'center' });
          doc.moveDown(0.5);

          // Table number
          doc.fontSize(36).text(`Table ${table.tableNumber}`, { align: 'center' });
          doc.moveDown(1);

          // QR Code
          const qrSize = 300;
          const xPosition = (doc.page.width - qrSize) / 2;
          doc.image(qrDataUrl, xPosition, doc.y, { width: qrSize });
          doc.moveDown(10);

          // Instruction
          doc.fontSize(18).text('Scan to Order', { align: 'center' });
          doc.moveDown(0.5);
          doc.fontSize(12).text('Point your camera at the QR code', { align: 'center' });

          // Details
          doc.moveDown(2);
          doc.fontSize(10).fillColor('#666');
          if (table.capacity) {
            doc.text(`Capacity: ${table.capacity} seats`, { align: 'center' });
          }
          if (table.location) {
            doc.text(`Location: ${table.location}`, { align: 'center' });
          }
        } catch (error) {
          console.error(`Failed to generate QR for table ${table.id}:`, error);
        }
      }
    }

    doc.end();
  }
}
