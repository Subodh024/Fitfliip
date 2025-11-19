import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AppLayout } from '../components/layout/app-layout';
import { MeasurementForm } from '../components/user-profile/measurement-form';
import { StylePreferences } from '../components/user-profile/style-preferences';
import { Button } from '../components/ui/button';
import { useAuthStore } from '../contexts/AuthContext';

interface UserMeasurements {
  height?: number;
  weight?: number;
  bodyShape?: string;
  bust?: number;
  waist?: number;
  hips?: number;
  inseam?: number;
  shoulderWidth?: number;
}

interface UserPreferences {
  favoriteCategories: string[];
  favoriteBrands: string[];
  favoriteColors: string[];
  styleTypes: string[];
}

export const UserProfile: React.FC = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'measurements' | 'preferences' | 'history'>('measurements');
  const [measurements, setMeasurements] = useState<UserMeasurements>({});
  const [preferences, setPreferences] = useState<UserPreferences>({
    favoriteCategories: [],
    favoriteBrands: [],
    favoriteColors: [],
    styleTypes: []
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      // Simulate API call to save profile data
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleMeasurementsChange = (newMeasurements: UserMeasurements) => {
    setMeasurements(prev => ({ ...prev, ...newMeasurements }));
  };

  const handlePreferencesChange = (field: keyof UserPreferences, values: string[]) => {
    setPreferences(prev => ({ ...prev, [field]: values }));
  };

  return (
    <AppLayout>
      <div className="py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          <div className="flex items-center space-x-4 mb-8">
            <div className="relative">
              <img
                src={user?.photoUrl || '/assets/images/default-avatar.jpg'}
                alt="User Avatar"
                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
              />
              <button className="absolute bottom-0 right-0 bg-blue-500 text-white p-1 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {user?.name || 'Your Profile'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {user?.email || 'Update your measurements and preferences'}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="flex">
                <button
                  onClick={() => setActiveTab('measurements')}
                  className={`px-6 py-4 text-sm font-medium ${
                    activeTab === 'measurements'
                      ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  Body Measurements
                </button>
                <button
                  onClick={() => setActiveTab('preferences')}
                  className={`px-6 py-4 text-sm font-medium ${
                    activeTab === 'preferences'
                      ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  Style Preferences
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-6 py-4 text-sm font-medium ${
                    activeTab === 'history'
                      ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  Try-On History
                </button>
              </nav>
            </div>

            <div className="p-6">
              {activeTab === 'measurements' && (
                <MeasurementForm
                  initialMeasurements={measurements}
                  onChange={handleMeasurementsChange}
                />
              )}

              {activeTab === 'preferences' && (
                <StylePreferences
                  initialPreferences={preferences}
                  onChange={handlePreferencesChange}
                />
              )}

              {activeTab === 'history' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Your Try-On History</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {[1, 2, 3].map((item) => (
                      <div key={item} className="bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                        <div className="aspect-[3/4] relative">
                          <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                            <span>Try-on image {item}</span>
                          </div>
                        </div>
                        <div className="p-3">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(Date.now() - item * 86400000).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 flex items-center justify-end space-x-4">
                {saveSuccess && (
                  <span className="text-green-600 dark:text-green-400">
                    Profile saved successfully!
                  </span>
                )}
                <Button
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
};