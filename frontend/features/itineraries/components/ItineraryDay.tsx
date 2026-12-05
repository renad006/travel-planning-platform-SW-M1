"use client";

import { useState } from "react";
import Link from "next/link"; // <--- Fixed this import
import { ItineraryDay as DayType, deleteActivity, deleteActivityImage, ItineraryDetails } from "../api";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ActivityForm } from "./ActivityForm";
import { BudgetForm } from "./BudgetForm";
import { TransportForm } from "./TransportForm";
import { ChevronUp, ChevronDown, Trash2, MapPin, Plus, Wallet, Bus } from "lucide-react"; // <--- Removed 'Link' from here

export function ItineraryDay({
  day,
  index,
  totalDays,
  itineraryId,
  onUpdate,
  onMoveUp,
  onMoveDown,
  onDelete,
}: {
  day: DayType;
  index: number;
  totalDays: number;
  itineraryId: string;
  onUpdate: (updated: ItineraryDetails) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: (dayId: string) => void;
}) {
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showDeleteDay, setShowDeleteDay] = useState(false);
  const [deleteActId, setDeleteActId] = useState<string | null>(null);
  const [deleteImgUrl, setDeleteImgUrl] = useState<{actId: string, url: string} | null>(null);
  
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showTransportForm, setShowTransportForm] = useState(false);

  const handleDeleteActivity = async () => {
    if (!deleteActId) return;
    try {
      const updated = await deleteActivity(itineraryId, day._id, deleteActId);
      onUpdate(updated);
      setDeleteActId(null);
    } catch {
      alert("Failed to delete activity");
    }
  };

  const handleDeleteImage = async () => {
    if (!deleteImgUrl) return;
    try {
      const updated = await deleteActivityImage(itineraryId, day._id, deleteImgUrl.actId, deleteImgUrl.url);
      onUpdate(updated);
      setDeleteImgUrl(null);
    } catch {
      alert("Failed to delete image");
    }
  };

  return (
    <div className="relative rounded-xl border border-border bg-card p-6 shadow-sm">
      {day.groupDayCount > 1 && (
        <div className="absolute -left-3 top-6 bottom-6 w-1 bg-brand-maroon rounded-full" title={`Part of a ${day.groupDayCount}-day stay in ${day.city}`} />
      )}

      <div className="flex items-start justify-between border-b border-border/50 pb-4 mb-4">
        <div>
          <h3 className="font-bold text-lg flex items-center gap-2">
            <span className="bg-brand-maroon text-white text-xs px-2 py-1 rounded-full">Day {day.dayNumber}</span>
            <MapPin className="h-4 w-4 text-muted-foreground" />
            {day.city}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {new Date(day.date).toLocaleDateString("en-GB", { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          
          {/* Integration Buttons (ITN-25, ITN-26) */}
          <div className="flex flex-wrap gap-2 mt-3">
            <Link
              href={`/itineraries/${itineraryId}/hotels?dayId=${day._id}`}
              className="inline-block rounded-full bg-brand-tan/20 px-3 py-1 text-xs font-semibold text-brand-maroon hover:bg-brand-tan/40 transition border border-brand-tan/50"
            >
              🏨 Find Hotels
            </Link>
            {index === 0 && (
              <Link
                href={`/itineraries/${itineraryId}/flights`}
                className="inline-block rounded-full bg-brand-tan/20 px-3 py-1 text-xs font-semibold text-brand-maroon hover:bg-brand-tan/40 transition border border-brand-tan/50"
              >
                ✈️ Find Flights to {day.city}
              </Link>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button onClick={onMoveUp} disabled={index === 0} className="p-1.5 rounded hover:bg-muted disabled:opacity-30" title="Move Up">
            <ChevronUp className="h-4 w-4" />
          </button>
          <button onClick={onMoveDown} disabled={index === totalDays - 1} className="p-1.5 rounded hover:bg-muted disabled:opacity-30" title="Move Down">
            <ChevronDown className="h-4 w-4" />
          </button>
          <button onClick={() => setShowDeleteDay(true)} className="p-1.5 rounded text-destructive hover:bg-destructive/10 ml-2" title="Delete Day">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {day.activities.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No activities planned for this day.</p>
        ) : (
          day.activities.map(act => (
            <div key={act._id} className="flex gap-4 rounded-lg border border-border/50 p-3 bg-background/50">
              {act.images && act.images.length > 0 && (
                <div className="h-16 w-16 shrink-0 rounded-md overflow-hidden relative group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={act.images[0]} alt={act.name} className="h-full w-full object-cover" />
                  <button 
                    onClick={() => setDeleteImgUrl({ actId: act._id, url: act.images[0] })}
                    className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white"
                    title="Remove image"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <p className="font-semibold">{act.name}</p>
                  <div className="flex items-center gap-2">
                    {act.cost && <span className="text-sm font-medium">{act.cost} {act.currency}</span>}
                    <button onClick={() => setDeleteActId(act._id)} className="text-destructive hover:underline text-xs">Remove</button>
                  </div>
                </div>
                {act.time && <p className="text-xs text-muted-foreground">at {act.time}</p>}
                {act.description && <p className="text-sm mt-1">{act.description}</p>}
              </div>
            </div>
          ))
        )}
      </div>

      {showActivityForm ? (
        <ActivityForm 
          itineraryId={itineraryId} 
          dayId={day._id} 
          onSuccess={(updated) => { onUpdate(updated); setShowActivityForm(false); }} 
          onCancel={() => setShowActivityForm(false)} 
        />
      ) : (
        <button 
          onClick={() => setShowActivityForm(true)}
          className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand-maroon hover:underline"
        >
          <Plus className="h-4 w-4" /> Add Activity
        </button>
      )}

      <div className="mt-6 border-t border-border/50 pt-4 space-y-4">
        <div>
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2"><Wallet className="h-4 w-4" /> Daily Budget</h4>
            <button onClick={() => setShowBudgetForm(!showBudgetForm)} className="text-xs text-brand-maroon hover:underline font-semibold">
              {showBudgetForm ? "Cancel" : "+ Add Entry"}
            </button>
          </div>
          {day.budgetEntries && day.budgetEntries.length > 0 && (
            <ul className="mt-2 space-y-1">
              {day.budgetEntries.map(b => (
                <li key={b._id} className="text-sm flex justify-between bg-muted/20 px-2 py-1 rounded">
                  <span className="capitalize">{b.category.replace(/-/g, ' ')}</span>
                  <span>{b.amount} {b.currency}</span>
                </li>
              ))}
            </ul>
          )}
          {showBudgetForm && (
            <BudgetForm itineraryId={itineraryId} dayId={day._id} onSuccess={(u) => { onUpdate(u); setShowBudgetForm(false); }} onCancel={() => setShowBudgetForm(false)} />
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2"><Bus className="h-4 w-4" /> Transport Costs</h4>
            <button onClick={() => setShowTransportForm(!showTransportForm)} className="text-xs text-brand-maroon hover:underline font-semibold">
              {showTransportForm ? "Cancel" : "+ Add Transport"}
            </button>
          </div>
          {day.transportCosts && day.transportCosts.length > 0 && (
            <ul className="mt-2 space-y-1">
              {day.transportCosts.map(t => (
                <li key={t._id} className="text-sm flex justify-between bg-muted/20 px-2 py-1 rounded">
                  <span>{t.mode}: {t.fromCity} &rarr; {t.toCity}</span>
                  <span>{t.amount} {t.currency}</span>
                </li>
              ))}
            </ul>
          )}
          {showTransportForm && (
            <TransportForm itineraryId={itineraryId} dayId={day._id} onSuccess={(u) => { onUpdate(u); setShowTransportForm(false); }} onCancel={() => setShowTransportForm(false)} />
          )}
        </div>
      </div>

      <ConfirmDialog open={showDeleteDay} title="Delete Day" description="Are you sure? This will delete all activities and budgets for this day." confirmLabel="Delete" onConfirm={() => { setShowDeleteDay(false); onDelete(day._id); }} onCancel={() => setShowDeleteDay(false)} />
      <ConfirmDialog open={!!deleteActId} title="Delete Activity" description="Remove this activity?" confirmLabel="Delete" onConfirm={handleDeleteActivity} onCancel={() => setDeleteActId(null)} />
      <ConfirmDialog open={!!deleteImgUrl} title="Remove Image" description="Remove this image from the activity?" confirmLabel="Remove" onConfirm={handleDeleteImage} onCancel={() => setDeleteImgUrl(null)} />
    </div>
  );
}