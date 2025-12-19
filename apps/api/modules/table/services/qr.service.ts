import * as QRCode from 'qrcode';

import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export interface QRTokenPayload {
  tableId: string;
  restaurantId: string;
  timestamp: number;
}

@Injectable()
export class QrService {
  constructor(private readonly jwtService: JwtService) {}

  /**
   * Generate signed JWT token for table QR code
   */
  async generateQrToken(tableId: string, restaurantId: string = 'default'): Promise<string> {
    const payload: QRTokenPayload = {
      tableId,
      restaurantId,
      timestamp: Date.now(),
    };

    // Sign token without expiration (unless needed for time-limited codes)
    return this.jwtService.signAsync(payload);
  }

  /**
   * Generate QR code URL with signed token
   */
  generateQrUrl(token: string, baseUrl: string = 'http://localhost:5173'): string {
    return `${baseUrl}/customer/menu?token=${token}`;
  }

  /**
   * Generate QR code as PNG data URL
   */
  async generateQrCodePng(url: string): Promise<string> {
    try {
      return await QRCode.toDataURL(url, {
        errorCorrectionLevel: 'H',
        width: 512,
        margin: 2,
      });
    } catch (error) {
      throw new Error(`Failed to generate QR code: ${error.message}`);
    }
  }

  /**
   * Verify QR token and extract payload
   */
  async verifyQrToken(token: string): Promise<QRTokenPayload> {
    try {
      return await this.jwtService.verifyAsync<QRTokenPayload>(token);
    } catch (error) {
      throw new Error('Invalid or expired QR code token');
    }
  }
}
