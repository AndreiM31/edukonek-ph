import React, { useState, useEffect } from 'react';
import SearchSelect from './SearchSelect';
import { REGIONS, getCities, getSchools } from './luzonSchools';
import { getRoleOptions } from './helpers';
import { loginUser } from './users';

const inputCls = 'w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm';
const labelCls = 'block text-xs text-slate-500 mb-1';

export default function Login({ onLoginSuccess, onSwitchToSignUp }) {
  const [academicLevel, setAcademicLevel] = useState(''); // 'Primary' | 'Secondary' | 'Tertiary'
  const [category, setCategory] = useState('Student');
  const [region, setRegion] = useState(null);
  const [city, setCity] = useState(null);
  const [school, setSchool] = useState(null);
  const [name, setName] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [password, setPassword] = useState('');
  const [checking, setChecking] = useState(false);

  // Security lockout state
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (lockoutSeconds <= 0) return;

    const timer = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          setFailedAttempts(0);
          setErrorMsg('');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const isFrozen = lockoutSeconds > 0;

  const handleLevelChange = (level) => {
    setAcademicLevel(level);
    setCategory('Student');
    setRegion(null);
    setCity(null);
    setSchool(null);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isFrozen || checking) return;

    if (!academicLevel || !region || !city || !school) {
      setErrorMsg('Please choose your education level, region, city, and school first.');
      return;
    }

    const location = `${city.label}, ${region.label}`;

    setChecking(true);
    let matchedUser = null;
    try {
      matchedUser = await loginUser(
        { academicLevel, category, school: school.label, schoolLocation: location, schoolId },
        name,
        password
      );
    } catch (err) {
      console.error(err);
      setChecking(false);
      setErrorMsg('Could not reach the server. Check your internet connection and try again.');
      return;
    }
    setChecking(false);

    if (matchedUser && matchedUser.status === 'pending') {
      setErrorMsg('Your account is still waiting for approval from an admin of your school. Please check back later.');
      return;
    }
    if (matchedUser && matchedUser.status === 'rejected') {
      setErrorMsg('Your admin account request was declined. Please contact your school.');
      return;
    }

    if (matchedUser) {
      setFailedAttempts(0);
      setErrorMsg('');
      onLoginSuccess(matchedUser);
      return;
    }

    const nextAttempts = failedAttempts + 1;
    setFailedAttempts(nextAttempts);

    if (nextAttempts >= 10) {
      setLockoutSeconds(30);
      setErrorMsg('Maximum login attempts (10) reached. Login is frozen for 30 seconds.');
    } else {
      setErrorMsg(
        `Invalid login. Your name, ID, password, role, or school may be wrong — or you haven't created an account yet. (${
          10 - nextAttempts
        } attempts remaining)`
      );
    }
  };

  // Dropdown data
  const regionOptions = REGIONS.map((r) => ({ key: r, label: r }));
  const cityOptions = region ? getCities(region.label).map((c) => ({ key: c, label: c })) : [];
  const schoolOptions =
    region && city
      ? getSchools(academicLevel, region.label, city.label).map((sch) => ({
          key: `${sch.name}|${sch.city}`,
          label: sch.name,
          sub: sch.city
        }))
      : [];
  const schoolLabel =
    academicLevel === 'Primary'
      ? 'Elementary School'
      : academicLevel === 'Secondary'
      ? 'High School'
      : 'School / University Name';

  const idLabel =
    category === 'Student' || category === 'Student Organization Officer'
      ? 'LRN / Student ID'
      : 'School / Faculty ID';

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xl relative">
        {isFrozen && (
          <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-center space-y-1">
            <p className="text-sm font-bold text-red-600">Login Section Frozen</p>
            <p className="text-xs text-red-700">
              Too many failed attempts. Try again in{' '}
              <span className="font-mono font-bold text-slate-900">{lockoutSeconds}s</span>.
            </p>
          </div>
        )}

        <div>
          <h2 className="text-xl font-bold text-slate-900">Log In</h2>
          <p className="text-xs text-slate-500 mt-0.5">Sign in to see your school's announcements.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* 1. EDUCATION LEVEL */}
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
              Education Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Primary', 'Secondary', 'Tertiary'].map((level) => (
                <button
                  key={level}
                  type="button"
                  disabled={isFrozen}
                  onClick={() => handleLevelChange(level)}
                  className={`py-2.5 rounded-lg text-sm font-semibold border transition disabled:opacity-50 ${
                    academicLevel === level
                      ? 'bg-orange-500 text-white border-orange-400'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {academicLevel && (
            <>
              {/* 2. ROLE */}
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  What are you?
                </label>
                <select
                  disabled={isFrozen}
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setErrorMsg('');
                  }}
                  className="w-full p-2.5 bg-white border border-orange-300 rounded-lg text-sm font-semibold text-orange-700 disabled:opacity-50"
                >
                  {getRoleOptions(academicLevel).map(([value, text]) => (
                    <option key={value} value={value}>{text}</option>
                  ))}
                </select>
              </div>

              {/* 3. REGION -> CITY -> SCHOOL */}
              <p className="text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">
                📍 Choose the location of the <strong>school you study or work at</strong> — not your home address.
              </p>

              <SearchSelect
                key={`region-${academicLevel}`}
                label="School's Region (Luzon)"
                placeholder="Search region, e.g. NCR"
                options={regionOptions}
                selected={region}
                onSelect={(o) => {
                  setRegion(o);
                  setCity(null);
                  setSchool(null);
                }}
                onClear={() => {
                  setRegion(null);
                  setCity(null);
                  setSchool(null);
                }}
                emptyMessage="Region not found in Luzon"
                disabled={isFrozen}
              />

              <SearchSelect
                key={`city-${academicLevel}-${region ? region.key : 'none'}`}
                label="School's City / Municipality"
                placeholder={region ? 'Search city' : 'Choose a region first'}
                options={cityOptions}
                selected={city}
                onSelect={(o) => {
                  setCity(o);
                  setSchool(null);
                }}
                onClear={() => {
                  setCity(null);
                  setSchool(null);
                }}
                emptyMessage="City not found in this region"
                disabled={isFrozen || !region}
              />

              <SearchSelect
                key={`school-${academicLevel}-${region ? region.key : 'none'}-${city ? city.key : 'none'}`}
                label={schoolLabel}
                placeholder={city ? 'Search your school' : 'Choose a city first'}
                options={schoolOptions}
                selected={school}
                onSelect={(o) => setSchool(o)}
                onClear={() => setSchool(null)}
                emptyMessage="University/school not exist"
                disabled={isFrozen || !city}
              />

              {/* 4. NAME */}
              <div>
                <label className={labelCls}>Full Name</label>
                <input
                  type="text"
                  required
                  disabled={isFrozen}
                  placeholder="Juan Dela Cruz"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`${inputCls} disabled:opacity-50`}
                />
              </div>

              {/* 5. LRN / FACULTY ID */}
              <div>
                <label className={labelCls}>{idLabel}</label>
                <input
                  type="text"
                  required
                  disabled={isFrozen}
                  placeholder="2026-00023M"
                  value={schoolId}
                  onChange={(e) => setSchoolId(e.target.value)}
                  className={`${inputCls} font-mono disabled:opacity-50`}
                />
              </div>

              {/* 6. PASSWORD */}
              <div>
                <label className={labelCls}>Password</label>
                <input
                  type="password"
                  required
                  disabled={isFrozen}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputCls} disabled:opacity-50`}
                />
              </div>
            </>
          )}

          {errorMsg && !isFrozen && (
            <p className="text-xs text-amber-600 font-medium">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={isFrozen || checking || !academicLevel}
            className="w-full py-2.5 bg-orange-500 hover:bg-orange-400 disabled:bg-slate-100 disabled:text-slate-500 font-bold rounded-lg text-sm transition text-white"
          >
            {isFrozen ? `Locked (${lockoutSeconds}s)` : checking ? 'Checking...' : 'Log In'}
          </button>
        </form>

        <p className="text-xs text-center text-slate-500">
          Haven't created an account yet?{' '}
          <button
            disabled={isFrozen}
            onClick={onSwitchToSignUp}
            className="text-emerald-600 hover:underline font-semibold disabled:opacity-50"
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}
