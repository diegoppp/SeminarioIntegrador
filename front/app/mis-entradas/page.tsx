"use client";

import Link from "next/link";
import { ArrowRight, Ticket } from "lucide-react";
import PageLayout from "@/components/ui/PageLayout";
import Eyebrow from "@/components/ui/Eyebrow";
import PurchaseCard from "@/features/checkout/components/PurchaseCard";
import { useMyPurchases } from "@/features/checkout/hooks/useMyPurchases";
import MyReviews from "@/features/reviews/components/MyReviews";
import { useMyReviews } from "@/features/reviews/hooks/useMyReviews";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";

export default function MisEntradasPage() {
  const authorized = useRequireAuth();
  const { ventas, loading, error } = useMyPurchases(authorized);
  const resenas = useMyReviews(authorized);

  return (
    <PageLayout width="wide">
      <Eyebrow>Mis compras</Eyebrow>
      <h1 className="mt-2 font-serif text-4xl tracking-tight">Mis entradas</h1>

      {error && <p className="mt-5 text-sm text-red-400">{error}</p>}

      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">Cargando...</p>
      ) : ventas.length === 0 ? (
        <div className="mt-8 rounded-lg border border-border bg-card p-10 text-center">
          <Ticket size={28} className="mx-auto text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">
            Todavía no compraste entradas.
          </p>
          <Link
            href="/#eventos"
            className="mt-4 inline-flex items-center gap-2 text-sm text-primary"
          >
            Descubrir eventos <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4">
          {ventas.map((venta) => (
            <PurchaseCard key={venta.id} venta={venta} />
          ))}
        </div>
      )}

      {resenas.error && (
        <p className="mt-8 text-sm text-red-400">{resenas.error}</p>
      )}
      <MyReviews eventos={resenas.eventos} onPublicar={resenas.publicar} />
    </PageLayout>
  );
}
