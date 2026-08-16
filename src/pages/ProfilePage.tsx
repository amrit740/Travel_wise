import React, { useState } from 'react';
import { User, Shield, Sparkles, Check, Save, Heart, DollarSign, Compass, Utensils } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const ProfilePage: React.FC = () => {
  const { user, updatePreferences } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [preferredCurrency, setPreferredCurrency] = useState(
    user?.preferences?.preferred_currency || 'INR'
  );
  const [dietary, setDietary] = useState(user?.preferences?.dietary_restrictions || 'None');
  const [pace, setPace] = useState(user?.preferences?.pace_preference || 'Balanced');
  const [accommodation, setAccommodation] = useState(
    user?.preferences?.accommodation_style || 'Mid-range Hotel'
  );
  const [transportation, setTransportation] = useState(
    user?.preferences?.transportation_mode || 'Cab / Ride-share'
  );
  const [favoriteStyles, setFavoriteStyles] = useState<string[]>(
    user?.preferences?.favorite_travel_styles || ['Culture & History', 'Food & Culinary']
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  const styleOptions = [
    'Culture & History',
    'Food & Culinary',
    'Beaches & Relaxation',
    'Adventure & Trekking',
    'Shopping & Bazaars',
    'Photography & Scenic',
    'Nightlife & Clubs',
    'Luxury & Wellness',
  ];

  const toggleStyle = (style: string) => {
    setFavoriteStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences({
      preferred_currency: preferredCurrency,
      dietary_restrictions: dietary,
      pace_preference: pace,
      accommodation_style: accommodation,
      transportation_mode: transportation,
      favorite_travel_styles: favoriteStyles,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4 pb-6 border-b border-slate-200">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center text-2xl font-bold shadow-md shadow-orange-500/20">
          {user?.name?.charAt(0) || 'U'}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              {user?.name || 'Traveler Profile'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase">
              {user?.role || 'User'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{user?.email}</p>
        </div>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl p-4 flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Travel preferences updated successfully! New AI itineraries will use these settings automatically.</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm space-y-8">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 font-display">
            <Sparkles className="w-5 h-5 text-orange-600" />
            AI Itinerary Personalization
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure your default travel habits so AI generates schedules tailored to your comfort and taste.
          </p>
        </div>

        {/* Currency and Dietary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Default Currency
            </label>
            <select
              value={preferredCurrency}
              onChange={(e) => setPreferredCurrency(e.target.value)}
              className="w-full p-3 rounded-2xl border border-slate-200 focus:border-orange-500 font-semibold text-xs text-slate-800 outline-none bg-white"
            >
              <option value="INR">INR (₹) - Indian Rupee</option>
              <option value="USD">USD ($) - US Dollar</option>
              <option value="EUR">EUR (€) - Euro</option>
              <option value="GBP">GBP (£) - British Pound</option>
              <option value="JPY">JPY (¥) - Japanese Yen</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Dietary Preference
            </label>
            <select
              value={dietary}
              onChange={(e) => setDietary(e.target.value)}
              className="w-full p-3 rounded-2xl border border-slate-200 focus:border-orange-500 font-semibold text-xs text-slate-800 outline-none bg-white"
            >
              <option value="None">All Cuisines (No restrictions)</option>
              <option value="Vegetarian">Pure Vegetarian</option>
              <option value="Vegan">Strict Vegan</option>
              <option value="Halal">Halal Preferred</option>
              <option value="Gluten-Free">Gluten-Free / Celiac</option>
              <option value="Jain">Jain Vegetarian</option>
            </select>
          </div>
        </div>

        {/* Pace & Accommodation */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Travel Pace
            </label>
            <select
              value={pace}
              onChange={(e) => setPace(e.target.value)}
              className="w-full p-3 rounded-2xl border border-slate-200 focus:border-orange-500 font-semibold text-xs text-slate-800 outline-none bg-white"
            >
              <option value="Relaxed">Relaxed (1-2 stops/day)</option>
              <option value="Balanced">Balanced (3-4 stops/day)</option>
              <option value="Fast-Paced">Packed (5+ stops/day)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Accommodation Style
            </label>
            <select
              value={accommodation}
              onChange={(e) => setAccommodation(e.target.value)}
              className="w-full p-3 rounded-2xl border border-slate-200 focus:border-orange-500 font-semibold text-xs text-slate-800 outline-none bg-white"
            >
              <option value="Budget Hostel">Budget Hostel</option>
              <option value="Mid-range Hotel">Mid-range Hotel</option>
              <option value="Boutique / Heritage">Boutique / Heritage</option>
              <option value="5-Star Luxury Resort">5-Star Luxury Resort</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Transit Mode
            </label>
            <select
              value={transportation}
              onChange={(e) => setTransportation(e.target.value)}
              className="w-full p-3 rounded-2xl border border-slate-200 focus:border-orange-500 font-semibold text-xs text-slate-800 outline-none bg-white"
            >
              <option value="Public Transit (Metro/Bus)">Public Transit (Metro/Bus)</option>
              <option value="Cab / Ride-share">Cab / Ride-share</option>
              <option value="Rental Car / Scooter">Rental Car / Scooter</option>
              <option value="Walking & Walking Tours">Walking & Trails</option>
            </select>
          </div>
        </div>

        {/* Favorite Travel Styles */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
            Favorite Travel Interests
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {styleOptions.map((style) => {
              const isSelected = favoriteStyles.includes(style);
              return (
                <button
                  type="button"
                  key={style}
                  onClick={() => toggleStyle(style)}
                  className={`p-3 rounded-2xl border text-xs font-bold text-left transition-all ${
                    isSelected
                      ? 'border-orange-600 bg-orange-50 text-orange-700 shadow-xs'
                      : 'border-slate-200 bg-slate-50/60 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{style}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-orange-600" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Save button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-600/20 flex items-center gap-2 active:scale-95 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
};
