"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  DndContext,
  DragOverlay,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { updateDealStageAction } from "@/lib/actions/deals";

export type KanbanDeal = {
  id: string;
  title: string;
  value: number;
  stage: string;
  company: { name: string } | null;
  contact: { firstName: string; lastName: string } | null;
};

const STAGE_LABELS: Record<string, string> = {
  LEAD: "Lead",
  CONTACTED: "Contacted",
  PROPOSAL: "Proposal",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
};

export function DealKanban({ stages, deals }: { stages: string[]; deals: KanbanDeal[] }) {
  const [items, setItems] = useState(deals);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const dealId = String(active.id);
    const newStage = String(over.id);

    const deal = items.find((d) => d.id === dealId);
    if (!deal || deal.stage === newStage) return;

    setItems((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage: newStage } : d)));
    startTransition(async () => {
      await updateDealStageAction(dealId, newStage);
    });
  }

  const activeDeal = items.find((d) => d.id === activeId);

  return (
    <DndContext id="deals-kanban" sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => (
          <Column
            key={stage}
            stage={stage}
            deals={items.filter((d) => d.stage === stage)}
          />
        ))}
      </div>
      <DragOverlay>{activeDeal && <DealCard deal={activeDeal} dragging />}</DragOverlay>
    </DndContext>
  );
}

function Column({ stage, deals }: { stage: string; deals: KanbanDeal[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const total = deals.reduce((sum, d) => sum + d.value, 0);

  return (
    <div
      ref={setNodeRef}
      className={`flex w-64 shrink-0 flex-col rounded-lg border bg-zinc-50 p-2 ${
        isOver ? "border-zinc-400 bg-zinc-100" : "border-zinc-200"
      }`}
    >
      <div className="mb-2 px-1">
        <div className="text-sm font-semibold text-zinc-900">{STAGE_LABELS[stage] ?? stage}</div>
        <div className="text-xs text-zinc-500">
          {deals.length} · ${total.toLocaleString()}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        {deals.map((deal) => (
          <DraggableDealCard key={deal.id} deal={deal} />
        ))}
      </div>
    </div>
  );
}

function DraggableDealCard({ deal }: { deal: KanbanDeal }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: deal.id });

  return (
    <div ref={setNodeRef} {...listeners} {...attributes} className={isDragging ? "opacity-30" : ""}>
      <DealCard deal={deal} />
    </div>
  );
}

function DealCard({ deal, dragging }: { deal: KanbanDeal; dragging?: boolean }) {
  return (
    <Link
      href={`/deals/${deal.id}`}
      onClick={(e) => dragging && e.preventDefault()}
      className={`block rounded-md border border-zinc-200 bg-white p-2 text-sm shadow-sm hover:border-zinc-300 ${
        dragging ? "rotate-1 shadow-md" : ""
      }`}
    >
      <div className="font-medium text-zinc-900">{deal.title}</div>
      <div className="text-xs text-zinc-500">
        {deal.company?.name ?? (deal.contact ? `${deal.contact.firstName} ${deal.contact.lastName}` : "—")}
      </div>
      <div className="mt-1 text-xs font-medium text-zinc-700">${deal.value.toLocaleString()}</div>
    </Link>
  );
}
