const fs = require('fs');
let code = fs.readFileSync('src/components/pages/PdfToImagesPage.tsx', 'utf8');

// Modify the render context logic to add a white background before rendering to the main canvas directly
code = code.replace(
`      if (!context) throw new Error('Could not get canvas context');

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      // Type asserting to bypass missing canvas type in some versions of @types/pdfjs-dist
      await page.render(renderContext as any).promise;

      // Handle transparent background for JPEG
      if (renderFormat === 'image/jpeg') {
        const bgCanvas = document.createElement('canvas');
        bgCanvas.width = canvas.width;
        bgCanvas.height = canvas.height;
        const bgCtx = bgCanvas.getContext('2d');
        if (bgCtx) {
          bgCtx.fillStyle = '#ffffff';
          bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
          bgCtx.drawImage(canvas, 0, 0);
          const dataUrl = bgCanvas.toDataURL(renderFormat, 0.95); // High quality jpeg

          setPagesData((prev) =>
            prev.map((p) => (p.pageNumber === pageNumber ? { ...p, dataUrl, rendering: false } : p))
          );
          return;
        }
      }

      const dataUrl = canvas.toDataURL(renderFormat);`,
`      if (!context) throw new Error('Could not get canvas context');

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (renderFormat === 'image/jpeg') {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      // Type asserting to bypass missing canvas type in some versions of @types/pdfjs-dist
      await page.render(renderContext as any).promise;

      const dataUrl = canvas.toDataURL(renderFormat, renderFormat === 'image/jpeg' ? 0.95 : undefined);`
);

// Fix memory leak on unmount and object urls if we used them (we use Data URLs so it's fine, but we should destroy the doc)
code = code.replace(
`  const handleReset = () => {
    setPdfFile(null);
    setNumPages(0);
    setPagesData([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };`,
`  const handleReset = () => {
    if (pdfDocumentRef.current) {
      pdfDocumentRef.current.destroy();
      pdfDocumentRef.current = null;
    }
    setPdfFile(null);
    setNumPages(0);
    setPagesData([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    return () => {
      if (pdfDocumentRef.current) {
        pdfDocumentRef.current.destroy();
      }
    };
  }, []);`
);

fs.writeFileSync('src/components/pages/PdfToImagesPage.tsx', code);
