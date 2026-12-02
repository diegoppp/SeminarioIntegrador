import { Injectable } from '@nestjs/common';
import * as QRCode from 'qrcode';

/**
 * Genera la imagen QR de una entrada. El contenido del código es el identificador
 * `codigoQR` de la entrada; una futura validación de acceso puede leerlo y
 * buscar la entrada en la base de datos.
 */
@Injectable()
export class QrService {
  generarPng(valor: string): Promise<Buffer> {
    return QRCode.toBuffer(valor, {
      type: 'png',
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
    });
  }
}
