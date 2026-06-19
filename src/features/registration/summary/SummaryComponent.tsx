import { ArrowLeft, Download, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
import { useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../store/store";
import { setCurrentStep } from "../../../store/registration/registration.slice";

export const SummaryComponent = () => {
  const dispatch = useAppDispatch();
  const formData = useAppSelector((state) => state.registration.formData);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  const handlePrev = () => {
    dispatch(setCurrentStep(3));
  };

  const formatCurrency = (val: string) => {
    if (!val) return "Não informado";
    const number = parseFloat(val);
    if (isNaN(number)) return val;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(number);
  };

  const orEmpty = (val: string) => val || "Não informado";

  const exportPDF = async () => {
    setExporting(true);
    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageW = pdf.internal.pageSize.getWidth();
      const margin = 16;
      const usableW = pageW - margin * 2;
      let y = 20;

      // ── Header ─────────────────────────────────────────────
      pdf.setFillColor(79, 70, 229);
      pdf.rect(0, 0, pageW, 14, "F");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.setTextColor(255, 255, 255);
      pdf.text("Resumo do Cadastro", pageW / 2, 9, { align: "center" });

      y = 26;
      pdf.setTextColor(30, 30, 60);
      pdf.setFontSize(16);
      pdf.text("Resumo do Cadastro", margin, y);

      y += 4;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(120, 120, 140);
      pdf.text(
        `Gerado em ${new Date().toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })}`,
        margin,
        y
      );

      y += 8;
      pdf.setDrawColor(220, 220, 235);
      pdf.setLineWidth(0.3);
      pdf.line(margin, y, pageW - margin, y);
      y += 8;

      const drawSection = (
        title: string,
        fields: { label: string; value: string }[]
      ) => {
        pdf.setFillColor(238, 242, 255);
        pdf.roundedRect(margin, y, usableW, 8, 1.5, 1.5, "F");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);
        pdf.setTextColor(67, 56, 202);
        pdf.text(title.toUpperCase(), margin + 4, y + 5.5);
        y += 12;

        const colW = usableW / 2 - 3;
        let col = 0;
        const startY = y;
        let maxY = y;

        fields.forEach(({ label, value }) => {
          const x = margin + col * (colW + 6);
          const rowY = col === 0 ? y : y;

          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(7.5);
          pdf.setTextColor(120, 120, 140);
          pdf.text(label.toUpperCase(), x, rowY);

          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(9.5);
          pdf.setTextColor(20, 20, 40);
          pdf.text(orEmpty(value), x, rowY + 5);

          if (col === 0) {
            col = 1;
          } else {
            col = 0;
            y += 16;
            maxY = y;
          }
        });

        if (col === 1) {
          y += 16;
          maxY = y;
        }

        y = maxY + 4;
        pdf.setDrawColor(220, 220, 235);
        pdf.setLineWidth(0.2);
        pdf.line(margin, y, pageW - margin, y);
        y += 8;
      };

      drawSection("Dados Pessoais", [
        { label: "Nome Completo", value: formData.fullName },
        { label: "Data de Nascimento", value: formData.birthDate },
        { label: "CPF", value: formData.cpf },
        { label: "Telefone", value: formData.phone },
      ]);

      drawSection("Informações Residenciais", [
        { label: "CEP", value: formData.cep },
        { label: "Endereço", value: formData.address },
        { label: "Bairro", value: formData.neighborhood },
        { label: "Cidade", value: formData.city },
        { label: "Estado (UF)", value: formData.state },
      ]);

      drawSection("Informações Profissionais", [
        { label: "Empresa", value: formData.company },
        { label: "Profissão", value: formData.profession },
        { label: "Salário", value: formatCurrency(formData.salary) },
      ]);

      const pageH = pdf.internal.pageSize.getHeight();
      pdf.setFillColor(246, 246, 250);
      pdf.rect(0, pageH - 12, pageW, 12, "F");
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7.5);
      pdf.setTextColor(160, 160, 180);
      pdf.text(
        "Documento gerado automaticamente — não requer assinatura.",
        pageW / 2,
        pageH - 5,
        { align: "center" }
      );

      pdf.save("resumo-cadastro.pdf");
    } finally {
      setExporting(false);
    }
  };

  const Section = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <div className="mb-6">
      <h3 className="text-lg font-bold text-indigo-900 border-b border-indigo-100 pb-2 mb-3">
        {title}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6">
        {children}
      </div>
    </div>
  );

  const Field = ({ label, value }: { label: string; value: string }) => (
    <div>
      <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
        {label}
      </span>
      <span className="block text-sm font-medium text-slate-900 mt-1">
        {value || "Não informado"}
      </span>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
      <div ref={summaryRef} className="bg-white p-6 sm:p-8 rounded-lg">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-extrabold text-slate-900">
            Resumo do Cadastro
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Verifique as informações preenchidas antes de exportar
          </p>
        </div>

        <Section title="Dados Pessoais">
          <Field label="Nome Completo" value={formData.fullName} />
          <Field label="Data de Nascimento" value={formData.birthDate} />
          <Field label="CPF" value={formData.cpf} />
          <Field label="Telefone" value={formData.phone} />
        </Section>

        <Section title="Endereço">
          <Field label="Endereço" value={formData.address} />
          <Field label="Bairro" value={formData.neighborhood} />
          <Field label="CEP" value={formData.cep} />
          <Field label="Cidade" value={formData.city} />
          <Field label="Estado" value={formData.state} />
        </Section>

        <Section title="Informações Profissionais">
          <Field label="Profissão" value={formData.profession} />
          <Field label="Empresa" value={formData.company} />
          <Field label="Salário" value={formatCurrency(formData.salary)} />
        </Section>
      </div>

      <div className="flex justify-between pt-6 border-t border-slate-100">
        <button
          type="button"
          onClick={handlePrev}
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </button>

        <button
          onClick={exportPDF}
          disabled={exporting}
          className="inline-flex items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {exporting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Gerando PDF…
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4" />
              Exportar PDF
            </>
          )}
        </button>
      </div>
    </div>
  );
};
