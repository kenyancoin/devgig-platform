import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PrintInvoiceButton } from "@/components/PrintInvoiceButton";

export const dynamic = "force-dynamic";

export default async function ContractInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/auth");

  const { id } = await params;
  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      client: { select: { id: true, username: true, email: true } },
      coder: {
        select: {
          id: true,
          username: true,
          email: true,
          profile: { select: { fullName: true, location: true } },
        },
      },
      milestones: { orderBy: { order: "asc" } },
    },
  });

  if (
    !contract ||
    (contract.clientId !== session.userId && contract.coderId !== session.userId)
  ) {
    notFound();
  }

  const paidTotal = contract.milestones
    .filter((m) => m.status === "PAID")
    .reduce((s, m) => s + m.amount, 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-xl font-bold text-white">Contract Statement / Invoice</h1>
        <PrintInvoiceButton />
      </div>

      <div className="rounded-2xl border border-slate-800 bg-white p-8 text-slate-900 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-2xl font-extrabold tracking-tight text-slate-900">DevGig Invoice</p>
            <p className="text-xs text-slate-500">Contract ID: {contract.id}</p>
            <p className="text-xs text-slate-500">
              Issued: {contract.createdAt.toISOString().slice(0, 10)}
            </p>
          </div>
          <div className="text-right text-sm">
            <p className="font-bold">Status: {contract.status}</p>
            <p className="text-slate-600">Currency: {contract.currency}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs font-bold uppercase text-slate-500">Billed From (Engineer)</p>
            <p className="mt-1 font-bold">
              {contract.coder.profile?.fullName || contract.coder.username}
            </p>
            <p className="text-slate-600">@{contract.coder.username}</p>
            <p className="text-slate-600">{contract.coder.email}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-slate-500">Billed To (Client)</p>
            <p className="mt-1 font-bold">@{contract.client.username}</p>
            <p className="text-slate-600">{contract.client.email}</p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm font-bold">{contract.title}</p>
          <p className="text-xs text-slate-600">{contract.summary}</p>
        </div>

        <table className="mt-6 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-xs uppercase text-slate-500">
              <th className="py-2">#</th>
              <th className="py-2">Milestone Deliverable</th>
              <th className="py-2">Status</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {contract.milestones.map((m) => (
              <tr key={m.id}>
                <td className="py-3">{m.order}</td>
                <td className="py-3">
                  <p className="font-semibold">{m.title}</p>
                  <p className="text-xs text-slate-500">{m.description}</p>
                </td>
                <td className="py-3 text-xs font-semibold">{m.status}</td>
                <td className="py-3 text-right font-semibold">${m.amount.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 space-y-1 border-t border-slate-300 pt-4 text-right text-sm">
          <p>
            Total Contract Value: <strong>${contract.totalAmount.toLocaleString()}</strong>
          </p>
          <p className="text-emerald-700">
            Amount Paid: <strong>${paidTotal.toLocaleString()}</strong>
          </p>
          <p className="text-base font-bold">
            Balance Remaining: ${(contract.totalAmount - paidTotal).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}