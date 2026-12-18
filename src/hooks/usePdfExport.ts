import { useState, useRef, useEffect } from 'react';
import type { Presentation } from '../types/presentation.js';

function usePdfExport() {
    const [snapshot, exportToPdf] = useState<Presentation | null>(null);
    const pages = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!snapshot || !pages.current) return;
        const slides = Array.from(pages.current.children) as HTMLElement[];
        let cancelled = false;

        async function renderPdf(name: string) {
            const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
                import('html2canvas'),
                import('jspdf'),
            ]);
            const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [800, 450] });
            await document.fonts.ready;
            for (const [index, slide] of slides.entries()) {
                if (cancelled) return;
                const canvas = await html2canvas(slide, {
                    scale: 2,
                    logging: false,
                    backgroundColor: '#ffffff',
                });
                if (index > 0) pdf.addPage([800, 450], 'landscape');
                pdf.addImage(canvas, 'PNG', 0, 0, 800, 450, undefined, 'FAST');
            }
            if (!cancelled) pdf.save(name + '.pdf');
        }

        renderPdf(snapshot.name)
            .catch(() => {
                if (!cancelled) window.alert('Не удалось создать PDF');
            })
            .finally(() => {
                if (!cancelled) exportToPdf(null);
            });
        return () => {
            cancelled = true;
        };
    }, [snapshot]);

    return { snapshot, pages, exportToPdf };
}
export { usePdfExport };
