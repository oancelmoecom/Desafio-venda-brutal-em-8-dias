import React, { useEffect, useState } from 'react';
import { Download, Eye, FileText, ShieldCheck } from 'lucide-react';
import { fetchProtectedEbookBlob } from '../services/api';
import { EbookMockup3D } from './Visuals3D';

interface LibrarySectionProps {
  token: string | null;
}

export const LibrarySection: React.FC<LibrarySectionProps> = ({ token }) => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const loadAuthorizedPdf = async (): Promise<string | null> => {
    if (pdfUrl) return pdfUrl;
    setLoading(true);
    setError(null);
    try {
      const blob = await fetchProtectedEbookBlob(token);
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
      return url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar o PDF autorizado.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    await loadAuthorizedPdf();
  };

  const handleDownload = async () => {
    const url = await loadAuthorizedPdf();
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Venda_Brutal_8_Dias_Enrick.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="space-y-2 text-center max-w-2xl mx-auto">
        <p className="text-xs font-medium text-[#60A5FA]">15 · Material Completo</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Biblioteca do E-book
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          O manual completo em PDF (24 páginas) está disponível desde o seu primeiro acesso com
          validação individual no servidor.
        </p>
      </header>

      <div className="max-w-2xl mx-auto rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
        <EbookMockup3D />

        <div className="space-y-4 flex flex-col items-center max-w-lg">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-bold text-white">
              Manual de Execução — Venda Brutal 8D
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Contém o mapa completo das 8 missões, filtros de seleção de produto, fórmulas de
              oferta (AIDA e PAS), roteiros de gravação, scripts de bolso e painel de controle.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#3B82F6]" />
            <span>Download protegido por autenticação no servidor · 24 páginas</span>
          </div>

          {error && (
            <div className="w-full rounded-xl border border-red-500/35 bg-red-950/30 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handlePreview}
              disabled={loading}
              className="btn-electric rounded-xl px-5 py-3 text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-50"
            >
              <Eye className="w-4 h-4" />
              <span>{loading ? 'Validando acesso...' : 'Visualizar PDF aqui'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={loading}
              className="rounded-xl border border-white/15 bg-[#05070B] px-5 py-3 text-sm font-medium text-slate-200 hover:border-[#3B82F6]/60 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-[#60A5FA]" />
              <span>Baixar E-book PDF</span>
            </button>
          </div>
        </div>
      </div>

      {pdfUrl && (
        <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-4 space-y-3">
          <div className="flex items-center justify-between px-2">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-300">
              <FileText className="w-4 h-4 text-[#60A5FA]" />
              Leitor Protegido do Manual Oficial
            </span>
          </div>
          <iframe
            src={pdfUrl}
            title="E-book Venda Brutal em 8 Dias"
            className="w-full h-[640px] rounded-xl border border-white/10 bg-[#05070B]"
          />
        </section>
      )}
    </div>
  );
};
