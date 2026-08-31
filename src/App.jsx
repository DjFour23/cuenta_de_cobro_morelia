import { useState } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export default function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [fecha, setFecha] = useState('Barranquilla 30 de SEPTIEMBRE 2026');
  const [marca, setMarca] = useState('GRUPO ADSA');
  const [periodo, setPeriodo] = useState('SEPTIEMBRE 2026');
  const [valor, setValor] = useState('350.000');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    } else {
      alert('Por favor selecciona un archivo PDF válido.');
    }
  };

  const generateUpdatedPDF = async () => {
    if (!pdfFile) return alert('Por favor sube el PDF base primero.');
    setIsProcessing(true);

    try {
      const fileBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(fileBuffer);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];

      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

      // 1. Tapar y reescribir la fecha superior
      firstPage.drawRectangle({ x: 65, y: 700, width: 350, height: 25, color: rgb(1, 1, 1) });
      firstPage.drawText(fecha, { x: 70, y: 708, size: 11, font: fontRegular, color: rgb(0, 0, 0) });

      // 2. Tapar y reescribir la MARCA superior (Centrada)
      firstPage.drawRectangle({ x: 200, y: 665, width: 240, height: 25, color: rgb(1, 1, 1) });
      firstPage.drawText(marca.toUpperCase(), { x: 265, y: 672, size: 12, font: fontRegular, color: rgb(0, 0, 0) });

      // 3. Tapar TODO el bloque de texto original inferior
      firstPage.drawRectangle({ x: 70, y: 430, width: 460, height: 50, color: rgb(1, 1, 1) });

      // 4. Reescribir el párrafo con los nuevos valores en dos líneas integrando la marca
      firstPage.drawText(`LA SUMA DE $${valor} POR CONCEPTO DE COMUNITY MANAGER ${periodo.toUpperCase()}`, { 
        x: 85, 
        y: 460, 
        size: 11, 
        font: fontRegular, 
        color: rgb(0, 0, 0) 
      });
      
      firstPage.drawText(`MARCA ${marca.toUpperCase()}.`, { 
        x: 85, 
        y: 445, 
        size: 11, 
        font: fontRegular, 
        color: rgb(0, 0, 0) 
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Cuenta_Cobro_${periodo.replace(/\s+/g, '_')}.pdf`;
      link.click();
    } catch (error) {
      console.error(error);
      alert('Error al modificar el PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', fontFamily: 'Arial', padding: '20px' }}>
      <h2>Actualizar Cuenta de Cobro</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
        <label>
          <strong>1. Sube el PDF original:</strong>
          <input type="file" accept="application/pdf" onChange={handleFileChange} style={{ display: 'block', marginTop: '5px' }} />
        </label>

        <label>
          <strong>Fecha superior:</strong>
          <input type="text" value={fecha} onChange={(e) => setFecha(e.target.value)} style={{ width: '100%', padding: '8px' }} />
        </label>
        
        <label>
          <strong>Marca / Empresa:</strong>
          <input type="text" value={marca} onChange={(e) => setMarca(e.target.value)} style={{ width: '100%', padding: '8px' }} />
        </label>

        <label>
          <strong>Valor ($):</strong>
          <input type="text" value={valor} onChange={(e) => setValor(e.target.value)} style={{ width: '100%', padding: '8px' }} />
        </label>

        <label>
          <strong>Periodo (Mes y Año):</strong>
          <input type="text" value={periodo} onChange={(e) => setPeriodo(e.target.value)} style={{ width: '100%', padding: '8px' }} />
        </label>

        <button 
          onClick={generateUpdatedPDF} 
          disabled={!pdfFile || isProcessing}
          style={{ padding: '12px', background: !pdfFile ? '#ccc' : '#007bff', color: '#fff', border: 'none', cursor: !pdfFile ? 'not-allowed' : 'pointer' }}
        >
          {isProcessing ? 'Generando...' : 'Descargar PDF Modificado'}
        </button>
      </div>
    </div>
  );
}