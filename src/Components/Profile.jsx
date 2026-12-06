import React, { useState } from 'react';
import { calcAge } from './helpers';

export default function Profile({ user, onUpdateUser, onBack }) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(user.name);
  const [errorMsg, setErrorMsg] = useState('');

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ ...user, profilePic: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNameSave = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const now = Date.now();
    const fourteenDaysInMs = 14 * 24 * 60 * 60 * 1000;
    const lastChanged = user.lastNameChangeDate || 0;

    if (now - lastChanged < fourteenDaysInMs) {
      const daysRemaining = Math.ceil((fourteenDaysInMs - (now - lastChanged)) / (1000 * 60 * 60 * 24));
      setErrorMsg(`Name change is on a 14-day cooldown. Please try again in ${daysRemaining} day(s).`);
      return;
    }

    onUpdateUser({
      ...user,
      name: newName,
      lastNameChangeDate: now
    });
    setIsEditingName(false);
    setErrorMsg('');
  };

  return (
    <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-orange-600">Academic Profile</h2>
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-900">
          ← Back to Dashboard
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5 p-5 bg-slate-50 border border-slate-200 rounded-xl mb-6">
        <div className="relative group">
          <div className="w-20 h-20 rounded-full bg-orange-500 flex items-center justify-center text-2xl font-bold overflow-hidden border-2 border-orange-400 text-white">
            {user.profilePic ? (
              <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              user.name.charAt(0)
            )}
          </div>
          <label className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer text-xs font-semibold text-white">
            Change
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
        </div>

        <div className="flex-1 text-center sm:text-left">
          {!isEditingName ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <h3 className="text-xl font-bold">{user.name}</h3>
              <button
                onClick={() => setIsEditingName(true)}
                className="text-xs px-2.5 py-1 bg-white hover:bg-slate-100 text-orange-600 border border-slate-300 rounded-lg transition self-center"
              >
                Edit Name (14-day cooldown)
              </button>
            </div>
          ) : (
            <form onSubmit={handleNameSave} className="space-y-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingName(false);
                    setNewName(user.name);
                    setErrorMsg('');
                  }}
                  className="px-3 py-1 text-xs bg-white hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 text-xs bg-orange-500 hover:bg-orange-400 font-semibold rounded-lg text-white"
                >
                  Save Name
                </button>
              </div>
            </form>
          )}

          {errorMsg && <p className="text-xs text-amber-600 mt-1">{errorMsg}</p>}

          <p className="text-xs text-slate-500 mt-1">{user.email}</p>
          <span className="inline-block mt-2 px-3 py-0.5 text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-300 rounded-full">
            {user.role || user.category}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="block text-xs text-slate-500 uppercase font-semibold mb-0.5">Student / Faculty ID</span>
          <span className="font-mono font-medium text-slate-900">{user.schoolId}</span>
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="block text-xs text-slate-500 uppercase font-semibold mb-0.5">Classification</span>
          <span className="font-medium text-slate-900">{user.category || 'Student'}</span>
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="block text-xs text-slate-500 uppercase font-semibold mb-0.5">Age & Birthday</span>
          <span className="font-medium text-slate-900">{calcAge(user.birthday) ?? user.age} years old ({user.birthday})</span>
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="block text-xs text-slate-500 uppercase font-semibold mb-0.5">School / University</span>
          <span className="font-medium text-slate-900">{user.school}</span>
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="block text-xs text-slate-500 uppercase font-semibold mb-0.5">College / Department</span>
          <span className="font-medium text-slate-900">{user.collegeDept || user.educationLevel || 'Main Campus'}</span>
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="block text-xs text-slate-500 uppercase font-semibold mb-0.5">
            {user.category && user.category !== 'Student' ? 'Position' : user.educationLevel === 'Senior High School' ? 'Track, Strand & Level' : 'Program & Year Level'}
          </span>
          <span className="font-medium text-slate-900">
            {user.category && user.category !== 'Student' ? user.role : user.shsTrack ? `${user.shsTrack} - ${user.shsStrand} (${user.yearLevel})` : `${user.program || 'General Academic'} • ${user.yearLevel || user.educationLevel || 'Standard'}`}
          </span>
        </div>
      </div>
    </div>
  );
}