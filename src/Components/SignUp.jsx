import React, { useState } from 'react';
import SearchSelect from './SearchSelect';
import {
  REGIONS,
  getCities,
  getSchools,
  COLLEGES,
  PROGRAMS_BY_COLLEGE,
  SCHOOL_ORGS,
  ORG_POSITIONS
} from './luzonSchools';
import { calcAge, todayISO, getRoleOptions } from './helpers';
import { registerUser, schoolRequiresApproval } from './users';
import { isDeptPresident } from './store';

const inputCls =
  'w-full p-2.5 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-lg text-sm';
const labelCls = 'block text-xs text-slate-500 dark:text-slate-400 mb-1';

const ELEM_GRADES = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'];
const JHS_GRADES = ['Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'];
const SHS_GRADES = ['Grade 11', 'Grade 12'];

export default function SignUp({ onSignUpSuccess, onSwitchToLogin, onClose }) {
  const [academicLevel, setAcademicLevel] = useState(''); // 'Primary' | 'Secondary' | 'Tertiary'
  const [category, setCategory] = useState('Student');
  const [region, setRegion] = useState(null);
  const [city, setCity] = useState(null);
  const [school, setSchool] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    birthday: '',
    phone: '',
    email: '',
    schoolId: '',
    educationLevel: 'College',
    gradeLevel: 'Grade 1',
    shsTrack: 'Academic Track',
    shsStrand: 'STEM (Science, Technology, Engineering, and Mathematics)',
    collegeDept: COLLEGES[0],
    program: PROGRAMS_BY_COLLEGE[COLLEGES[0]][0],
    yearLevel: '1st Year',
    orgName: SCHOOL_ORGS[0],
    orgPosition: 'Member',
    orgEmail: '',
    password: ''
  });

  const isTertiary = academicLevel === 'Tertiary';
  const ready = Boolean(academicLevel && school);
  const showPhone = category !== 'Student' || isTertiary;
  const roleOptions = getRoleOptions();
  const availablePrograms = PROGRAMS_BY_COLLEGE[formData.collegeDept] || [];

  const handleLevelChange = (level) => {
    setAcademicLevel(level);
    setCategory('Student');
    setRegion(null);
    setCity(null);
    setSchool(null);
    setError('');
    setFormData((f) => ({
      ...f,
      educationLevel:
        level === 'Primary' ? 'Elementary' : level === 'Secondary' ? 'Junior High School' : 'College',
      gradeLevel: level === 'Primary' ? 'Grade 1' : 'Grade 7',
      yearLevel: '1st Year'
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'educationLevel') {
      setFormData({
        ...formData,
        educationLevel: value,
        gradeLevel: value === 'Senior High School' ? 'Grade 11' : 'Grade 7'
      });
      return;
    }
    if (name === 'collegeDept') {
      const nextPrograms = PROGRAMS_BY_COLLEGE[value] || [];
      setFormData({
        ...formData,
        collegeDept: value,
        program: nextPrograms[0] || ''
      });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!region || !city || !school) {
      setError('Please choose your region, city, and school from the lists.');
      return;
    }

    if ((category === 'Student' || category === 'Student Organization') && isTertiary && !formData.program) {
      setError('Please choose your program from the list.');
      return;
    }

    const age = calcAge(formData.birthday);
    if (age === null || age < 0) {
      setError('Please enter a valid birthday.');
      return;
    }

    let studentDetails = {};
    if (category === 'Student' || category === 'Student Organization') {
      if (academicLevel === 'Primary') {
        studentDetails = {
          educationLevel: 'Elementary',
          yearLevel: formData.gradeLevel,
          program: `Elementary (${formData.gradeLevel})`
        };
      } else if (academicLevel === 'Secondary') {
        if (formData.educationLevel === 'Senior High School') {
          studentDetails = {
            educationLevel: 'Senior High School',
            yearLevel: formData.gradeLevel,
            shsTrack: formData.shsTrack,
            shsStrand: formData.shsStrand,
            program: `${formData.shsTrack} - ${formData.shsStrand}`
          };
        } else {
          studentDetails = {
            educationLevel: 'Junior High School',
            yearLevel: formData.gradeLevel,
            program: `Junior High School (${formData.gradeLevel})`
          };
        }
      } else {
        studentDetails = {
          educationLevel: 'College',
          collegeDept: formData.collegeDept,
          program: formData.program,
          yearLevel: formData.yearLevel
        };
      }
    }

    const resolvedRole =
      category === 'Student Organization'
        ? `${formData.orgPosition} - ${formData.orgName}`
        : category;

    const newUserRecord = {
      category,
      academicLevel,
      name: formData.name.trim(),
      birthday: formData.birthday,
      age,
      schoolId: formData.schoolId.trim().toUpperCase(),
      email: formData.email.trim(),
      school: school.label,
      schoolLocation: `${city.label}, ${region.label}`,
      role: resolvedRole,
      ...(category === 'College Dean' && { collegeDept: formData.collegeDept }),
      ...(category === 'Department President' && {
        collegeDept: formData.collegeDept,
        program: formData.program
      }),
      ...(showPhone && { phone: formData.phone }),
      ...((category === 'Student' || category === 'Student Organization') && studentDetails),
      ...(category === 'Student Organization' && {
        orgName: formData.orgName,
        orgPosition: formData.orgPosition,
        orgEmail: formData.orgEmail
      })
    };

    setSubmitting(true);
    try {
      const saved = await registerUser(newUserRecord, formData.password);
      if (saved.status === 'pending') {
        setSubmitted(true);
        setSubmitting(false);
      } else {
        onSignUpSuccess(saved);
      }
    } catch (err) {
      setError(
        err.message === 'exists'
          ? 'An account with this ID already exists for this role, college, and program. Try logging in instead.'
          : err.message || 'Could not create the account. Check your internet connection and try again.'
      );
      setSubmitting(false);
    }
  };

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

  const approvalNeeded =
    Boolean(school && city && region) &&
    isDeptPresident({ category }) &&
    schoolRequiresApproval(school.label, `${city.label}, ${region.label}`);

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 text-slate-900 dark:text-slate-100">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md space-y-3 shadow-2xl text-center">
          <div className="text-4xl">⏳</div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Request sent for approval</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Your Department President account at <span className="font-semibold">{school?.label}</span> needs approval from a
            College Dean before you can log in. Please check back later.
          </p>
          <button
            onClick={onSwitchToLogin}
            className="w-full py-2.5 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-lg text-sm transition"
          >
            Back to Log In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 text-slate-900 dark:text-slate-100">
      <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-3">
          <h2 className="text-xl font-bold text-emerald-600 dark:text-emerald-400">EduKonek PH Registration</h2>
          <button
            onClick={onClose}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-lg"
          >
            ✕
          </button>
        </div>

        {/* STEP 1: ACADEMIC LEVEL */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-1.5">
            Academic Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['Primary', 'Secondary', 'Tertiary'].map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => handleLevelChange(level)}
                className={`py-2.5 rounded-lg text-sm font-semibold border transition ${
                  academicLevel === level
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* STEP 2: REGION -> CITY -> SCHOOL */}
        {academicLevel && (
          <div className="space-y-3">
            <p className="text-xs text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/30 rounded-lg px-3 py-2">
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
              disabled={!region}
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
              disabled={!city}
            />
          </div>
        )}

        {/* STEP 3: ROLE + FORM */}
        {ready && (
          <>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-1.5">
                Select Your Role
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setError('');
                }}
                className="w-full p-2.5 bg-white dark:bg-slate-900 border border-orange-300 dark:border-orange-500/50 rounded-lg text-sm font-semibold text-orange-700 dark:text-orange-300"
              >
                {roleOptions.map(([value, text]) => (
                  <option key={value} value={value}>{text}</option>
                ))}
              </select>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* COLLEGE DEAN SELECTION */}
              {category === 'College Dean' && (
                <div>
                  <label className={labelCls}>College</label>
                  <select
                    name="collegeDept"
                    value={formData.collegeDept}
                    onChange={handleChange}
                    className={inputCls}
                  >
                    {COLLEGES.map((col) => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* DEPARTMENT PRESIDENT SELECTION */}
              {category === 'Department President' && (
                <div className="space-y-3">
                  <div>
                    <label className={labelCls}>College</label>
                    <select
                      name="collegeDept"
                      value={formData.collegeDept}
                      onChange={handleChange}
                      className={inputCls}
                    >
                      {COLLEGES.map((col) => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Program / Department</label>
                    <select
                      name="program"
                      value={formData.program}
                      onChange={handleChange}
                      className={inputCls}
                    >
                      {availablePrograms.map((prog) => (
                        <option key={prog} value={prog}>{prog}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* STUDENT ORGANIZATION SELECTION */}
              {category === 'Student Organization' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
                  <div>
                    <label className={labelCls}>School Organization</label>
                    <select
                      name="orgName"
                      value={formData.orgName}
                      onChange={handleChange}
                      className={inputCls}
                    >
                      {SCHOOL_ORGS.map((org) => (
                        <option key={org} value={org}>{org}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Position / Role in Organization</label>
                    <select
                      name="orgPosition"
                      value={formData.orgPosition}
                      onChange={handleChange}
                      className={inputCls}
                    >
                      {ORG_POSITIONS.map((pos) => (
                        <option key={pos} value={pos}>{pos}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Juan Dela Cruz"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    {category === 'College Dean'
                      ? 'Dean ID (must start with DEAN-)'
                      : category === 'Department President'
                      ? 'Dept President ID (must start with DEPT-)'
                      : 'LRN / Student ID'}
                  </label>
                  <input
                    type="text"
                    name="schoolId"
                    required
                    placeholder={
                      category === 'College Dean'
                        ? 'DEAN-CEN-001'
                        : category === 'Department President'
                        ? 'DEPT-BSCPE-001'
                        : '2026-00023M'
                    }
                    value={formData.schoolId}
                    onChange={handleChange}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>

              <div className={`grid grid-cols-1 ${showPhone ? 'sm:grid-cols-2' : ''} gap-3`}>
                <div>
                  <label className={labelCls}>Birthday</label>
                  <input
                    type="date"
                    name="birthday"
                    required
                    max={todayISO()}
                    value={formData.birthday}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>
                {showPhone && (
                  <div>
                    <label className={labelCls}>Phone / Mobile Number</label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      placeholder="0917-123-4567"
                      value={formData.phone}
                      onChange={handleChange}
                      className={inputCls}
                    />
                  </div>
                )}
              </div>

              {/* STUDENT & STUDENT ORGANIZATION ACADEMIC FIELDS */}
              {(category === 'Student' || category === 'Student Organization') && (
                <>
                  {academicLevel === 'Primary' && (
                    <div>
                      <label className={labelCls}>Grade Level</label>
                      <select name="gradeLevel" value={formData.gradeLevel} onChange={handleChange} className={inputCls}>
                        {ELEM_GRADES.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {academicLevel === 'Secondary' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Education Level</label>
                          <select
                            name="educationLevel"
                            value={formData.educationLevel}
                            onChange={handleChange}
                            className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/40 rounded-lg text-sm font-medium text-emerald-700 dark:text-emerald-300"
                          >
                            <option value="Junior High School">Junior High School</option>
                            <option value="Senior High School">Senior High School</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Grade Level</label>
                          <select name="gradeLevel" value={formData.gradeLevel} onChange={handleChange} className={inputCls}>
                            {(formData.educationLevel === 'Senior High School' ? SHS_GRADES : JHS_GRADES).map((g) => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {formData.educationLevel === 'Senior High School' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={labelCls}>SHS Track</label>
                            <select name="shsTrack" value={formData.shsTrack} onChange={handleChange} className={inputCls}>
                              <option value="Academic Track">Academic Track</option>
                              <option value="TVL Track">Technical-Vocational-Livelihood (TVL)</option>
                              <option value="Arts and Design Track">Arts and Design Track</option>
                              <option value="Sports Track">Sports Track</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelCls}>SHS Strand / Specialization</label>
                            <select name="shsStrand" value={formData.shsStrand} onChange={handleChange} className={inputCls}>
                              <option value="STEM (Science, Technology, Engineering, and Mathematics)">STEM</option>
                              <option value="ABM (Accountancy, Business, and Management)">ABM</option>
                              <option value="HUMSS (Humanities and Social Sciences)">HUMSS</option>
                              <option value="GAS (General Academic Strand)">GAS</option>
                              <option value="TVL - ICT (Information & Communications Technology)">TVL - ICT</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {isTertiary && (
                    <div className="space-y-3">
                      <div>
                        <label className={labelCls}>College</label>
                        <select
                          name="collegeDept"
                          value={formData.collegeDept}
                          onChange={handleChange}
                          className={inputCls}
                        >
                          {COLLEGES.map((col) => (
                            <option key={col} value={col}>{col}</option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Program / Department</label>
                          <select
                            name="program"
                            value={formData.program}
                            onChange={handleChange}
                            className={inputCls}
                          >
                            {availablePrograms.map((prog) => (
                              <option key={prog} value={prog}>{prog}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Year Level</label>
                          <select name="yearLevel" value={formData.yearLevel} onChange={handleChange} className={inputCls}>
                            <option value="1st Year">1st Year</option>
                            <option value="2nd Year">2nd Year</option>
                            <option value="3rd Year">3rd Year</option>
                            <option value="4th Year">4th Year</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {category === 'Student Organization' && (
                <div>
                  <label className={labelCls}>Organization Official Email</label>
                  <input
                    type="email"
                    name="orgEmail"
                    required
                    placeholder="isg.org@school.edu.ph"
                    value={formData.orgEmail}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="juan@school.edu.ph"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>
              </div>

              {approvalNeeded && (
                <p className="text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-lg px-3 py-2">
                  ⚠️ Department President accounts need approval from a College Dean before you can log in.
                </p>
              )}
              {error && <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:text-slate-600 dark:disabled:text-slate-400 text-slate-950 font-bold rounded-lg text-sm transition mt-2"
              >
                {submitting ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          </>
        )}

        <p className="text-xs text-center text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <button
            onClick={onSwitchToLogin}
            className="text-orange-600 dark:text-orange-400 hover:underline font-semibold"
          >
            Log In
          </button>
        </p>
      </div>
    </div>
  );
}