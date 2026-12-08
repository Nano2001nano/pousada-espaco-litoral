"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/app/lib/firebase";
import { EventoForm, HospedagemData } from "../../../components/eventoForm";

/**
 * Página de Edição de Hospedagem Existente
 * 
 * Busca os dados do documento pelo ID da URL, preenche o formulário
 * reutilizável `EventoForm` e atualiza o registro no Firestore.
 */
export default function EditarHospedagemPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [initialData, setInitialData] = useState<HospedagemData | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Carrega os dados atuais da hospedagem ao abrir a página
  useEffect(() => {
    const fetchHospedagem = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, "hospedagens", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setInitialData({
            nomeHospede: data.nomeHospede || "",
            telefone: data.telefone || "",
            documento: data.documento || "",
            quarto: data.quarto || "",
            dataCheckIn: data.dataCheckIn || "",
            dataCheckOut: data.dataCheckOut || "",
            valorDiaria: data.valorDiaria || "",
            adiantamento: data.adiantamento || "",
            statusConta: data.statusConta || "Aberta",
            consumos: data.consumos || [],
            observacoes: data.observacoes || "",
          });
        } else {
          alert("Hospedagem não encontrada.");
          router.push("/gerenciamento");
        }
      } catch (error) {
        console.error("Erro ao carregar hospedagem:", error);
        alert("Erro ao buscar dados da hospedagem.");
      } finally {
        setLoading(false);
      }
    };

    fetchHospedagem();
  }, [id, router]);

  // Salva as alterações no Firestore
  const handleAtualizar = async (formData: HospedagemData) => {
    if (!id) return;
    setIsSubmitting(true);

    try {
      const consumosLimpos = (formData.consumos || []).map((c) => ({
        id: Number(c.id || Date.now()),
        descricao: String(c.descricao || ""),
        valor: String(c.valor || "0"),
      }));

      const parseNumber = (val: string | number | undefined) => {
        if (!val) return 0;
        const parsed = parseFloat(
          val.toString().replace(/[^0-9,.-]+/g, "").replace(",", ".")
        );
        return isNaN(parsed) ? 0 : parsed;
      };

      await updateDoc(doc(db, "hospedagens", id), {
        nomeHospede: String(formData.nomeHospede || ""),
        telefone: String(formData.telefone || ""),
        documento: String(formData.documento || ""),
        quarto: String(formData.quarto || ""),
        dataCheckIn: String(formData.dataCheckIn || ""),
        dataCheckOut: String(formData.dataCheckOut || ""),
        valorDiaria: String(formData.valorDiaria || "0"),
        valorDiariaNum: parseNumber(formData.valorDiaria),
        adiantamento: String(formData.adiantamento || "0"),
        adiantamentoNum: parseNumber(formData.adiantamento),
        statusConta: String(formData.statusConta || "Aberta"),
        consumos: consumosLimpos,
        observacoes: String(formData.observacoes || ""),
        diasEstadia: Number(formData.diasEstadia || 1),
        totalDiarias: Number(formData.totalDiarias || 0),
        totalConsumo: Number(formData.totalConsumo || 0),
        totalGeral: Number(formData.totalGeral || 0),
        saldoPagar: Number(formData.saldoPagar || 0),
      });

      alert("Hospedagem atualizada com sucesso!");
      router.push("/gerenciamento");
    } catch (error) {
      console.error("Erro ao atualizar hospedagem:", error);
      alert("Erro ao salvar alterações.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#ecfdf5] text-amber-900/70 font-semibold">
        Carregando dados da hospedagem...
      </div>
    );
  }

  return (
    <EventoForm
      initialData={initialData}
      onSubmit={handleAtualizar}
      isSubmitting={isSubmitting}
    />
  );
}