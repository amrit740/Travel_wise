import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock,
  MapPin,
  Sparkles,
  Edit2,
  Trash2,
  Plus,
  Compass,
  Utensils,
  Hotel,
  Camera,
  ShoppingBag,
  Moon,
  Footprints,
  Info,
  Calendar,
  RefreshCw,
  Eye,
} from 'lucide-react';
import { ItineraryDay, Activity } from '../../types';
import { formatCurrency } from '../../lib/utils';

interface ItineraryTimelineProps {
  days: ItineraryDay[];
  selectedDayNumber: number;
  onSelectDay: (dayNumber: number) => void;
  currency?: string;
  onAddActivity: (dayId: string) => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (activityId: string) => void;
  onRegenerateActivity: (activityId: string, dayTitle: string) => void;
  onRegenerateDay: (dayId: string, dayNumber: number) => void;
  onFocusMapPin?: (activity: Activity) => void;
  isRegeneratingActivityId?: string | null;
  isRegeneratingDayId?: string | null;
  readOnly?: boolean;
}

const getCategoryBadge = (category: string) => {
  switch (category) {
    case 'Food & Dining':
      return { bg: 'bg-orange-50 text-orange-700 border-orange-200', icon: Utensils };
    case 'Sightseeing':
      return { bg: 'bg-purple-50 text-purple-700 border-purple-200', icon: Camera };
    case 'Culture & History':
      return { bg: 'bg-rose-50 text-rose-700 border-rose-200', icon: Compass };
    case 'Adventure':
      return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: Footprints };
    case 'Hotel / Stay':
      return { bg: 'bg-blue-50 text-blue-700 border-blue-200', icon: Hotel };
    case 'Shopping':
      return { bg: 'bg-pink-50 text-pink-700 border-pink-200', icon: ShoppingBag };
    case 'Nightlife':
      return { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: Moon };
    default:
      return { bg: 'bg-slate-50 text-slate-700 border-slate-200', icon: MapPin };
  }
};

export const ItineraryTimeline: React.FC<ItineraryTimelineProps> = ({
  days,
  selectedDayNumber,
  onSelectDay,
  currency = 'INR',
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onRegenerateActivity,
  onRegenerateDay,
  onFocusMapPin,
  isRegeneratingActivityId,
  isRegeneratingDayId,
  readOnly = false,
}) => {
  const currentDay = days.find((d) => d.day_number === selectedDayNumber) || days[0];

  if (!days || days.length === 0) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
        <p className="text-slate-500 font-semibold">No itinerary days generated yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Day Selector Pills Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {days.map((day) => {
          const isSelected = day.day_number === selectedDayNumber;
          return (
            <button
              type="button"
              key={day.id}
              onClick={() => onSelectDay(day.day_number)}
              className={`px-4 py-2.5 rounded-2xl text-sm font-bold transition-all shrink-0 flex items-center gap-2 border-2 ${
                isSelected
                  ? 'border-orange-600 bg-orange-600 text-white shadow-md shadow-orange-600/25 scale-[1.02]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Day {day.day_number}</span>
              <span
                className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${
                  isSelected ? 'bg-orange-700 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {day.activities?.length || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Day Content Card */}
      {currentDay && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          {/* Day Header Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-orange-600 uppercase tracking-wider mb-1">
                <span>Day {currentDay.day_number}</span>
                <span>•</span>
                <span>{currentDay.date}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
                {currentDay.title}
              </h3>
              {currentDay.description && (
                <p className="text-sm text-slate-500 mt-1 max-w-2xl">{currentDay.description}</p>
              )}
            </div>

            {/* Actions for Day */}
            {!readOnly && (
              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => onRegenerateDay(currentDay.id, currentDay.day_number)}
                  disabled={isRegeneratingDayId === currentDay.id}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-700 text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-200"
                  title="Regenerate all activities for this day"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isRegeneratingDayId === currentDay.id ? 'animate-spin' : ''}`}
                  />
                  <span>Refresh Day</span>
                </button>

                <button
                  type="button"
                  onClick={() => onAddActivity(currentDay.id)}
                  className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Activity</span>
                </button>
              </div>
            )}
          </div>

          {/* Activities Timeline */}
          <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2 sm:before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-orange-200">
            {(!currentDay.activities || currentDay.activities.length === 0) && (
              <div className="py-8 text-center text-slate-400">
                <p className="text-sm">No activities planned for this day yet.</p>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => onAddActivity(currentDay.id)}
                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-50 text-orange-600 text-xs font-bold hover:bg-orange-100"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add First Activity
                  </button>
                )}
              </div>
            )}

            {currentDay.activities?.map((activity, idx) => {
              const badge = getCategoryBadge(activity.category);
              const CategoryIcon = badge.icon;
              const isBeingRegenerated = isRegeneratingActivityId === activity.id;

              return (
                <motion.div
                  key={activity.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative group bg-slate-50/70 hover:bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-orange-300 hover:shadow-md transition-all"
                >
                  {/* Timeline dot */}
                  <div className="absolute -left-[30px] sm:-left-[38px] top-6 w-5 h-5 rounded-full bg-white border-4 border-orange-500 shadow-xs flex items-center justify-center" />

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      {/* Meta Tags (Time & Category) */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
                          <Clock className="w-3 h-3 text-orange-500" />
                          {activity.start_time || 'Flexible'}
                          {activity.duration && ` • ${activity.duration}`}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border ${badge.bg}`}
                        >
                          <CategoryIcon className="w-3 h-3" />
                          {activity.category}
                        </span>

                        <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                          {activity.estimated_cost === 0
                            ? 'Free Entry'
                            : formatCurrency(activity.estimated_cost, currency)}
                        </span>
                      </div>

                      {/* Activity Title */}
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                        <span>{activity.name}</span>
                      </h4>

                      {/* Description */}
                      {activity.description && (
                        <p className="text-sm text-slate-600 leading-relaxed">{activity.description}</p>
                      )}

                      {/* Location & Map Trigger */}
                      {activity.location && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onFocusMapPin && onFocusMapPin(activity)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline"
                          >
                            <MapPin className="w-3.5 h-3.5 text-orange-500" />
                            {activity.location}
                          </button>
                        </div>
                      )}

                      {/* Insider Notes */}
                      {activity.notes && (
                        <div className="mt-2 text-xs font-medium text-amber-800 bg-amber-50/80 border border-amber-200/60 rounded-xl p-2.5 flex items-start gap-1.5">
                          <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>{activity.notes}</span>
                        </div>
                      )}
                    </div>

                    {/* Activity Action Controls */}
                    {!readOnly && (
                      <div className="flex items-center gap-1.5 self-end sm:self-start opacity-90 group-hover:opacity-100 transition-opacity">
                        {/* Swap / AI Regenerate */}
                        <button
                          type="button"
                          onClick={() => onRegenerateActivity(activity.id, currentDay.title)}
                          disabled={isBeingRegenerated}
                          className="p-2 rounded-xl text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                          title="Swap with AI alternative activity"
                        >
                          <Sparkles className={`w-4 h-4 ${isBeingRegenerated ? 'animate-spin text-orange-600' : ''}`} />
                        </button>

                        {/* Edit */}
                        <button
                          type="button"
                          onClick={() => onEditActivity(activity)}
                          className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit activity details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          onClick={() => onDeleteActivity(activity.id)}
                          className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Remove activity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
