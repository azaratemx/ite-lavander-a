export type NivelEtiqueta = 'pedido' | 'prenda' | 'bolsa';

export type EtiquetaPayload = {
  nivel: NivelEtiqueta;
  codigo: string;
  texto: string[];
  barcodeValue: string;
};

export type ResultadoImpresion = {
  exito: boolean;
  mensaje: string;
  payload: EtiquetaPayload;
};

/** Mock de impresión. FORCE_PRINT_FAIL=1 simula fallo (SC-004). */
export class EtiquetaPrintAdapter {
  buildPayload(nivel: NivelEtiqueta, codigo: string, lineas: string[]): EtiquetaPayload {
    return {
      nivel,
      codigo,
      texto: lineas,
      barcodeValue: codigo,
    };
  }

  imprimir(payload: EtiquetaPayload): ResultadoImpresion {
    if (process.env.FORCE_PRINT_FAIL === '1') {
      return {
        exito: false,
        mensaje: 'No se pudo imprimir la etiqueta. Verifique la impresora e intente de nuevo.',
        payload,
      };
    }
    console.log('[EtiquetaPrint]', JSON.stringify(payload));
    return {
      exito: true,
      mensaje: `Etiqueta de ${payload.nivel} impresa correctamente.`,
      payload,
    };
  }
}

export const etiquetaPrint = new EtiquetaPrintAdapter();
