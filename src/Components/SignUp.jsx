import React, { useState } from 'react';
import SearchSelect from './SearchSelect';
import { REGIONS, getCities, getSchools, DEGREE_PROGRAMS } from './luzonSchools';
import { calcAge, todayISO, getRoleOptions } from './helpers';
import { registerUser } from './users';

const inputCls = 'w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm';
const labelCls = 'block text-xs text-slate-400 mb-1';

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
    program: '',
    yearLevel: '1st Year',
    collegeDept: 'College of Engineering',
    orgName: '',
    orgPosition: 'President',
    orgEmail: '',
    password: ''
  });

  const isTertiary = academicLevel === 'Tertiary';
  const ready = academicLevel && school;
  const showPhone = category !== 'Student' || isTertiary;

  const roleOptions = getRoleOptions(academicLevel);

  const handleLevelChange = (level) => {
    setAcademicLevel(level);
    setCategory('Student');
    setRegion(null);
    setCity(null);
    setSchool(null);
    setError('');
    setFormData((f) => ({
      ...f,
      program: '',
      yearLevel: '1st Year',
      educationLevel:
        level === 'Primary' ? 'Elementary' : level === 'Secondary' ? 'Junior High School' : 'College',
      gradeLevel: level === 'Primary' ? 'Grade 1' : 'Grade 7'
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
    if (isTertiary && category === 'Student' && !formData.program) {
      setError('Please choose your degree program from the list.');
      return;
    }

    const age = calcAge(formData.birthday);
    if (age === null || age < 0) {
      setError('Please enter a valid birthday.');
      return;
    }

    // Student-specific details
    let studentDetails = {};
    if (category === 'Student') {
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
          program: formData.program,
          yearLevel: formData.yearLevel
        };
      }
    }

    const newUserRecord = {
      category,
      academicLevel,
      name: formData.name.trim(),
      birthday: formData.birthday,
      age, // calculated from the birthday at sign-up
      schoolId: formData.schoolId.trim(),
      email: formData.email.trim(),
      school: school.label,
      schoolLocation: `${city.label}, ${region.label}`,
      role:
        category === 'Student Organization Officer'
          ? `${formData.orgPosition} (${formData.orgName})`
          : category === 'Teacher'
          ? isTertiary
            ? 'Professor'
            : 'Teacher'
          : category,
      ...(showPhone && { phone: formData.phone }),
      ...(category === 'Student' && studentDetails),
      ...(category === 'College Dean' && { collegeDept: formData.collegeDept }),
      ...(category === 'Student Organization Officer' && {
        orgName: formData.orgName,
        orgPosition: formData.orgPosition,
        orgEmail: formData.orgEmail
      })
    };

    setSubmitting(true);
    try {
      const saved = await registerUser(newUserRecord, formData.password);
      onSignUpSuccess(saved);
    } catch (err) {
      setError(
        err.message === 'exists'
          ? 'An account with this ID already exists for this school and role. Try logging in instead.'
          : 'Could not create the account. Check your internet connection and try again.'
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
  const programOptions = DEGREE_PROGRAMS.map((p) => ({ key: p, label: p }));

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-slate-700 pb-3">
          <h2 className="text-xl font-bold text-emerald-400">EduKonek PH Registration</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-lg">✕</button>
        </div>

        {/* STEP 1: ACADEMIC LEVEL */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">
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
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* STEP 2: REGION -> CITY -> SCHOOL (all academic levels) */}
        {academicLevel && (
          <div className="space-y-3">
            <p className="text-xs text-blue-300 bg-blue-500/10 border border-blue-500/30 rounded-lg px-3 py-2">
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
              <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">
                Select Your Role
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setError('');
                }}
                className="w-full p-2.5 bg-slate-950 border border-blue-500/60 rounded-lg text-sm font-semibold text-blue-300"
              >
                {roleOptions.map(([value, text]) => (
                  <option key={value} value={value}>{text}</option>
                ))}
              </select>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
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
                    {category === 'Student' || category === 'Student Organization Officer'
                      ? 'LRN / Student ID'
                      : 'School / Faculty ID'}
                  </label>
                  <input
                    type="text"
                    name="schoolId"
                    required
                    placeholder="2026-00023M"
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

              {/* ---------- STUDENT FIELDS ---------- */}
              {category === 'Student' && (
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
                            className="w-full p-2.5 bg-slate-900 border border-emerald-500/50 rounded-lg text-sm font-medium text-emerald-300"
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <SearchSelect
                        label="Degree Program"
                        placeholder="Search your program"
                        options={programOptions}
                        selected={formData.program ? { key: formData.program, label: formData.program } : null}
                        onSelect={(o) => setFormData((f) => ({ ...f, program: o.label }))}
                        onClear={() => setFormData((f) => ({ ...f, program: '' }))}
                        emptyMessage="Program not found"
                      />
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
                  )}
                </>
              )}

              {/* ---------- COLLEGE DEAN ---------- */}
              {category === 'College Dean' && (
                <div>
                  <label className={labelCls}>College / Department</label>
                  <input
                    type="text"
                    name="collegeDept"
                    required
                    placeholder="College of Engineering"
                    value={formData.collegeDept}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>
              )}

              {/* ---------- STUDENT ORGANIZATION ---------- */}
              {category === 'Student Organization Officer' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Organization Name</label>
                      <input
                        type="text"
                        name="orgName"
                        required
                        placeholder="ICpEP Student Edition"
                        value={formData.orgName}
                        onChange={handleChange}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Position</label>
                      <select name="orgPosition" value={formData.orgPosition} onChange={handleChange} className={inputCls}>
                        <option value="President">President</option>
                        <option value="Vice President">Vice President</option>
                        <option value="Secretary">Secretary</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Organization Official Email</label>
                    <input
                      type="email"
                      name="orgEmail"
                      required
                      placeholder="icpep.org@school.edu.ph"
                      value={formData.orgEmail}
                      onChange={handleChange}
                      className={inputCls}
                    />
                  </div>
                </>
              )}

              {/* ---------- EMAIL + PASSWORD (ALL ROLES) ---------- */}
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

              {error && <p className="text-xs text-amber-400 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-600 disabled:text-slate-300 text-slate-950 font-bold rounded-lg text-sm transition mt-2"
              >
                {submitting ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          </>
        )}

        <p className="text-xs text-center text-slate-400">
          Already registered?{' '}
          <button onClick={onSwitchToLogin} className="text-blue-400 hover:underline font-semibold">
            Log In
          </button>
        </p>
      </div>
    </div>
  );
}
