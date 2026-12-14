// PROTOTYPE DATA - starter lists of Primary, Secondary and Tertiary schools in LUZON.
// Add more schools by adding a line: s('School Name', 'City', REGION)

const NCR = 'NCR (Metro Manila)';
const CAR = 'CAR (Cordillera)';
const R1 = 'Region I (Ilocos)';
const R2 = 'Region II (Cagayan Valley)';
const R3 = 'Region III (Central Luzon)';
const R4A = 'Region IV-A (CALABARZON)';
const R5 = 'Region V (Bicol)';

const s = (name, city, region) => ({ name, city, region });

export const LUZON_SCHOOLS = [
  // ---------- NCR ----------
  s('University of the Philippines Manila', 'Manila', NCR),
  s('Polytechnic University of the Philippines (Main)', 'Manila', NCR),
  s('University of Santo Tomas', 'Manila', NCR),
  s('De La Salle University', 'Manila', NCR),
  s('Technological University of the Philippines - Manila', 'Manila', NCR),
  s('Eulogio "Amang" Rodriguez Institute of Science and Technology (EARIST)', 'Manila', NCR),
  s('University of the East', 'Manila', NCR),
  s('Far Eastern University', 'Manila', NCR),
  s('Mapúa University', 'Manila', NCR),
  s('Adamson University', 'Manila', NCR),
  s('San Beda University', 'Manila', NCR),
  s('Lyceum of the Philippines University - Manila', 'Manila', NCR),
  s('National University', 'Manila', NCR),
  s('Pamantasan ng Lungsod ng Maynila', 'Manila', NCR),
  s('Colegio de San Juan de Letran', 'Manila', NCR),
  s('Philippine Normal University', 'Manila', NCR),
  s('Centro Escolar University', 'Manila', NCR),
  s('Manuel L. Quezon University', 'Manila', NCR),
  s('University of the Philippines Diliman', 'Quezon City', NCR),
  s('Ateneo de Manila University', 'Quezon City', NCR),
  s('Miriam College', 'Quezon City', NCR),
  s('New Era University', 'Quezon City', NCR),
  s('Trinity University of Asia', 'Quezon City', NCR),
  s('Technological Institute of the Philippines - Quezon City', 'Quezon City', NCR),
  s('Quezon City University', 'Quezon City', NCR),
  s('University of Makati', 'Makati', NCR),
  s('Rizal Technological University', 'Mandaluyong', NCR),
  s('Pamantasan ng Lungsod ng Pasig', 'Pasig', NCR),
  s('Taguig City University', 'Taguig', NCR),
  s('Technological University of the Philippines - Taguig', 'Taguig', NCR),
  s('University of Caloocan City', 'Caloocan', NCR),
  s('Pamantasan ng Lungsod ng Valenzuela', 'Valenzuela', NCR),
  s('Our Lady of Fatima University', 'Valenzuela', NCR),
  s('Pamantasan ng Lungsod ng Muntinlupa', 'Muntinlupa', NCR),
  s('University of Perpetual Help System DALTA', 'Las Piñas', NCR),
  s('City of Malabon University', 'Malabon', NCR),
  s('Marikina Polytechnic College', 'Marikina', NCR),
  s('Olivarez College', 'Parañaque', NCR),

  // ---------- CAR ----------
  s('University of the Philippines Baguio', 'Baguio', CAR),
  s('Saint Louis University', 'Baguio', CAR),
  s('University of Baguio', 'Baguio', CAR),
  s('University of the Cordilleras', 'Baguio', CAR),
  s('Benguet State University', 'La Trinidad', CAR),
  s('Mountain Province State Polytechnic College', 'Bontoc', CAR),
  s('Kalinga State University', 'Tabuk', CAR),

  // ---------- Region I ----------
  s('Mariano Marcos State University', 'Batac', R1),
  s('Northern Christian College', 'Laoag', R1),
  s('University of Northern Philippines', 'Vigan', R1),
  s('Don Mariano Marcos Memorial State University', 'Bacnotan', R1),
  s('Pangasinan State University', 'Lingayen', R1),
  s('Lyceum-Northwestern University', 'Dagupan', R1),
  s('University of Pangasinan', 'Dagupan', R1),
  s('University of Luzon', 'Dagupan', R1),
  s('Urdaneta City University', 'Urdaneta', R1),

  // ---------- Region II ----------
  s('Cagayan State University', 'Tuguegarao', R2),
  s('University of Saint Louis Tuguegarao', 'Tuguegarao', R2),
  s('Saint Paul University Philippines', 'Tuguegarao', R2),
  s('Isabela State University', 'Echague', R2),
  s('Nueva Vizcaya State University', 'Bayombong', R2),
  s("Saint Mary's University", 'Bayombong', R2),
  s('Quirino State University', 'Diffun', R2),

  // ---------- Region III ----------
  s('Bulacan State University', 'Malolos', R3),
  s('Baliuag University', 'Baliuag', R3),
  s('Holy Angel University', 'Angeles City', R3),
  s('Angeles University Foundation', 'Angeles City', R3),
  s('Don Honorio Ventura State University', 'Bacolor', R3),
  s('Pampanga State Agricultural University', 'Magalang', R3),
  s('Tarlac State University', 'Tarlac City', R3),
  s('Central Luzon State University', 'Science City of Muñoz', R3),
  s('Wesleyan University-Philippines', 'Cabanatuan', R3),
  s('Nueva Ecija University of Science and Technology', 'Cabanatuan', R3),
  s('Bataan Peninsula State University', 'Balanga', R3),
  s('Aurora State College of Technology', 'Baler', R3),
  s('Gordon College', 'Olongapo', R3),
  s('Columban College', 'Olongapo', R3),
  s('Ramon Magsaysay Technological University', 'Iba', R3),

  // ---------- Region IV-A ----------
  s('De La Salle University - Dasmariñas', 'Dasmariñas', R4A),
  s('Cavite State University', 'Indang', R4A),
  s('Adventist University of the Philippines', 'Silang', R4A),
  s('Batangas State University', 'Batangas City', R4A),
  s('University of Batangas', 'Batangas City', R4A),
  s('Lyceum of the Philippines University - Batangas', 'Batangas City', R4A),
  s('De La Salle Lipa', 'Lipa City', R4A),
  s('University of the Philippines Los Baños', 'Los Baños', R4A),
  s('Laguna State Polytechnic University', 'Santa Cruz', R4A),
  s('Malayan Colleges Laguna', 'Cabuyao', R4A),
  s('Manuel S. Enverga University Foundation', 'Lucena City', R4A),
  s('Southern Luzon State University', 'Lucban', R4A),

  // ---------- Region V ----------
  s('Ateneo de Naga University', 'Naga City', R5),
  s('University of Nueva Caceres', 'Naga City', R5),
  s('Camarines Sur Polytechnic Colleges', 'Nabua', R5),
  s('Bicol University', 'Legazpi City', R5),
  s('Aquinas University of Legazpi', 'Legazpi City', R5),
  s('Partido State University', 'Goa', R5),
  s('Camarines Norte State College', 'Daet', R5),
  s('Sorsogon State University', 'Sorsogon City', R5),
  s('Catanduanes State University', 'Virac', R5),
];

// ---------- SECONDARY (HIGH SCHOOLS) - starter list ----------
export const SECONDARY_SCHOOLS = [
  // NCR
  s('Manila Science High School', 'Manila', NCR),
  s('Manila High School', 'Manila', NCR),
  s('Araullo High School', 'Manila', NCR),
  s('Torres High School', 'Manila', NCR),
  s('Colegio de San Juan de Letran - High School', 'Manila', NCR),
  s('Philippine Science High School - Main Campus', 'Quezon City', NCR),
  s('Quezon City Science High School', 'Quezon City', NCR),
  s('Quezon City High School', 'Quezon City', NCR),
  s('Ramon Magsaysay (Cubao) High School', 'Quezon City', NCR),
  s('Ateneo de Manila High School', 'Quezon City', NCR),
  s('University of the Philippines Integrated School', 'Quezon City', NCR),
  s('Makati Science High School', 'Makati', NCR),
  s('Makati High School', 'Makati', NCR),
  s('Assumption College', 'Makati', NCR),
  s('Pasig City Science High School', 'Pasig', NCR),
  s('Rizal High School', 'Pasig', NCR),
  s('Taguig City Science High School', 'Taguig', NCR),
  s('Caloocan High School', 'Caloocan', NCR),
  s('Caloocan City Science High School', 'Caloocan', NCR),
  s('Marikina Science High School', 'Marikina', NCR),
  s('Marikina High School', 'Marikina', NCR),
  s('Valenzuela City School of Mathematics and Science', 'Valenzuela', NCR),
  s('Las Piñas City National Science High School', 'Las Piñas', NCR),
  s('Parañaque Science High School', 'Parañaque', NCR),
  s('Muntinlupa Science High School', 'Muntinlupa', NCR),
  s('De La Salle Santiago Zobel School', 'Muntinlupa', NCR),
  s('San Beda College Alabang', 'Muntinlupa', NCR),
  s('La Salle Green Hills', 'Mandaluyong', NCR),
  s('Mandaluyong High School', 'Mandaluyong', NCR),
  s('Xavier School', 'San Juan', NCR),
  // CAR
  s('Baguio City National High School', 'Baguio', CAR),
  s('Baguio City National Science High School', 'Baguio', CAR),
  s('Easter School', 'Baguio', CAR),
  s('Saint Louis University Laboratory High School', 'Baguio', CAR),
  s('Benguet National High School', 'La Trinidad', CAR),
  // Region I
  s('Ilocos Norte National High School', 'Laoag', R1),
  s('Ilocos Sur National High School', 'Vigan', R1),
  s('La Union National High School', 'San Fernando (La Union)', R1),
  s('Pangasinan National High School', 'Lingayen', R1),
  s('Dagupan City National High School', 'Dagupan', R1),
  s('Urdaneta City National High School', 'Urdaneta', R1),
  // Region II
  s('Cagayan National High School', 'Tuguegarao', R2),
  s('Isabela National High School', 'Ilagan', R2),
  s('Santiago City National High School', 'Santiago City', R2),
  s('Nueva Vizcaya General Comprehensive High School', 'Bayombong', R2),
  s('Philippine Science High School - Cagayan Valley Campus', 'Bayombong', R2),
  // Region III
  s('Philippine Science High School - Central Luzon Campus', 'Science City of Muñoz', R3),
  s('Pampanga High School', 'San Fernando (Pampanga)', R3),
  s('Angeles City Science High School', 'Angeles City', R3),
  s('Tarlac National High School', 'Tarlac City', R3),
  s('Nueva Ecija High School', 'Cabanatuan', R3),
  s('Bataan National High School', 'Balanga', R3),
  s('Olongapo City National High School', 'Olongapo', R3),
  // Region IV-A
  s('Philippine Science High School - CALABARZON Campus', 'Los Baños', R4A),
  s('Cavite National High School', 'Cavite City', R4A),
  s('Dasmariñas National High School', 'Dasmariñas', R4A),
  s('Batangas National High School', 'Batangas City', R4A),
  s('Lipa City National High School', 'Lipa City', R4A),
  s('Quezon National High School', 'Lucena City', R4A),
  s('Antipolo National High School', 'Antipolo', R4A),
  s('San Jose National High School', 'Antipolo', R4A),
  s('Mayamot National High School', 'Antipolo', R4A),
  s('Bagong Nayon II National High School', 'Antipolo', R4A),
  s('San Roque National High School', 'Antipolo', R4A),
  s('Dela Paz National High School', 'Antipolo', R4A),
  s('San Isidro National High School', 'Antipolo', R4A),
  s('Antipolo City Senior High School', 'Antipolo', R4A),
  s('Dalig National High School', 'Antipolo', R4A),
  s('Cupang National High School', 'Antipolo', R4A),
  // Region V
  s('Philippine Science High School - Bicol Region Campus', 'Goa', R5),
  s('Camarines Sur National High School', 'Naga City', R5),
  s('Naga City Science High School', 'Naga City', R5),
  s('Legazpi City National High School', 'Legazpi City', R5),
  s('Sorsogon National High School', 'Sorsogon City', R5),
  s('Camarines Norte National High School', 'Daet', R5),
  s('Catanduanes National High School', 'Virac', R5),
];

// ---------- PRIMARY (ELEMENTARY SCHOOLS) - starter list ----------
export const PRIMARY_SCHOOLS = [
  // NCR
  s('Ateneo de Manila Grade School', 'Quezon City', NCR),
  s('University of the Philippines Integrated School', 'Quezon City', NCR),
  s('Commonwealth Elementary School', 'Quezon City', NCR),
  s('Manuel L. Quezon Elementary School', 'Manila', NCR),
  s('Rosauro Almario Elementary School', 'Manila', NCR),
  s('Magat Salamat Elementary School', 'Manila', NCR),
  s('Colegio de San Juan de Letran - Grade School', 'Manila', NCR),
  s('Makati Elementary School', 'Makati', NCR),
  s('Assumption College', 'Makati', NCR),
  s('La Salle Green Hills', 'Mandaluyong', NCR),
  s('Xavier School', 'San Juan', NCR),
  s('De La Salle Santiago Zobel School', 'Muntinlupa', NCR),
  s('Marikina Elementary School', 'Marikina', NCR),
  s('Taguig Integrated School', 'Taguig', NCR),
  // CAR
  s('Easter School', 'Baguio', CAR),
  s('Saint Louis University Laboratory Elementary School', 'Baguio', CAR),
  // Region III
  s('Holy Angel University - Basic Education', 'Angeles City', R3),
  // Region IV-A
  s('De La Salle Lipa - Basic Education', 'Lipa City', R4A),
  s('Sta. Cruz Elementary School', 'Antipolo', R4A),
  s('Bagong Nayon I Elementary School', 'Antipolo', R4A),
  s('Juan Sumulong Elementary School', 'Antipolo', R4A),
  s('Bagong Nayon II Elementary School', 'Antipolo', R4A),
  s('San Isidro Elementary School', 'Antipolo', R4A),
  s('Isaias S. Tapales Elementary School', 'Antipolo', R4A),
  s('Bagong Nayon IV Elementary School', 'Antipolo', R4A),
  s('Peace Village Elementary School', 'Antipolo', R4A),
  s('Dela Paz Elementary School', 'Antipolo', R4A),
  s('Nazarene Ville Elementary School', 'Antipolo', R4A),
  // Region V
  s('Ateneo de Naga University - Basic Education', 'Naga City', R5),
];

// ---------- CITIES / MUNICIPALITIES PER REGION ----------
const CITIES_BY_REGION = {
  [NCR]: ['Caloocan', 'Las Piñas', 'Makati', 'Malabon', 'Mandaluyong', 'Manila', 'Marikina', 'Muntinlupa', 'Navotas', 'Parañaque', 'Pasay', 'Pasig', 'Pateros', 'Quezon City', 'San Juan', 'Taguig', 'Valenzuela'],
  [CAR]: ['Baguio', 'La Trinidad', 'Tabuk', 'Bontoc', 'Bangued', 'Lagawe'],
  [R1]: ['Laoag', 'Batac', 'Vigan', 'Candon', 'San Fernando (La Union)', 'Bacnotan', 'Agoo', 'Dagupan', 'Lingayen', 'Urdaneta', 'Alaminos', 'San Carlos (Pangasinan)'],
  [R2]: ['Tuguegarao', 'Aparri', 'Ilagan', 'Santiago City', 'Cauayan', 'Echague', 'Bayombong', 'Diffun'],
  [R3]: ['Angeles City', 'San Fernando (Pampanga)', 'Mabalacat', 'Bacolor', 'Magalang', 'Malolos', 'Meycauayan', 'San Jose del Monte', 'Baliuag', 'Tarlac City', 'Cabanatuan', 'Science City of Muñoz', 'Gapan', 'Palayan', 'Balanga', 'Olongapo', 'Iba', 'Baler'],
  [R4A]: ['Antipolo', 'Cainta', 'Taytay', 'Bacoor', 'Imus', 'Dasmariñas', 'General Trias', 'Trece Martires', 'Cavite City', 'Tagaytay', 'Indang', 'Silang', 'Calamba', 'Santa Rosa', 'Biñan', 'Cabuyao', 'San Pablo', 'Los Baños', 'Santa Cruz', 'Batangas City', 'Lipa City', 'Tanauan', 'Lucena City', 'Lucban', 'Tayabas'],
  [R5]: ['Naga City', 'Iriga City', 'Legazpi City', 'Tabaco City', 'Daet', 'Sorsogon City', 'Virac', 'Nabua', 'Goa'],
};

export const REGIONS = [NCR, CAR, R1, R2, R3, R4A, R5];

const SCHOOLS_BY_LEVEL = {
  Primary: PRIMARY_SCHOOLS,
  Secondary: SECONDARY_SCHOOLS,
  Tertiary: LUZON_SCHOOLS,
};

export function getCities(region) {
  const set = new Set(CITIES_BY_REGION[region] || []);
  Object.values(SCHOOLS_BY_LEVEL)
    .flat()
    .forEach((sch) => {
      if (sch.region === region) set.add(sch.city);
    });
  return [...set].sort((a, b) => a.localeCompare(b));
}

export function getSchools(level, region, city) {
  return (SCHOOLS_BY_LEVEL[level] || [])
    .filter((sch) => sch.region === region && sch.city === city)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const DEGREE_PROGRAMS = [
  'BS in Chemical Engineering (BSCHE)',
  'BS in Civil Engineering (BSCE)',
  'BS in Computer Engineering (BSCPE)',
  'BS in Electrical Engineering (BSEE)',
  'Bachelor of Science in Architecture (BSA)',
  'Bachelor of Science in Interior Design (BSID)',
  'Bachelor in Fine Arts (BFA)',
  'Bachelor of Secondary Education (BSE)',
  'Bachelor of Technology and Livelihood Education (BTLEd)',
  'Special Education',
  'Bachelor of Science in Business Administration (BSBA)',
  'Bachelor of Science in Entrepreneurship (BSENTREP)',
  'Bachelor of Science in Office Administration (BSOA)',
  'Bachelor in Public Administration (BPA)',
  'BS in Applied Physics (BSAP)',
  'BS in Computer Science (BSCS)',
  'BS in Industrial Psychology (BSIP)',
  'BS in Mathematics (BSMATH)',
];

export const COLLEGES = [
  'College of Engineering (CEN)',
  'College of Architecture and Fine Arts (CAFA)',
  'College of Education (CED)',
  'College of Business Administration / College of Business and Public Administration (COBPA)',
  'College of Arts and Sciences (CAS)',
];

export const PROGRAMS_BY_COLLEGE = {
  'College of Engineering (CEN)': [
    'BS in Chemical Engineering (BSCHE)',
    'BS in Civil Engineering (BSCE)',
    'BS in Computer Engineering (BSCPE)',
    'BS in Electrical Engineering (BSEE)',
  ],
  'College of Architecture and Fine Arts (CAFA)': [
    'Bachelor of Science in Architecture (BSA)',
    'Bachelor of Science in Interior Design (BSID)',
    'Bachelor in Fine Arts (BFA)',
  ],
  'College of Education (CED)': [
    'Bachelor of Secondary Education (BSE)',
    'Bachelor of Technology and Livelihood Education (BTLEd)',
    'Special Education',
  ],
  'College of Business Administration / College of Business and Public Administration (COBPA)': [
    'Bachelor of Science in Business Administration (BSBA)',
    'Bachelor of Science in Entrepreneurship (BSENTREP)',
    'Bachelor of Science in Office Administration (BSOA)',
    'Bachelor in Public Administration (BPA)',
  ],
  'College of Arts and Sciences (CAS)': [
    'BS in Applied Physics (BSAP)',
    'BS in Computer Science (BSCS)',
    'BS in Industrial Psychology (BSIP)',
    'BS in Mathematics (BSMATH)',
  ],
};

export const SCHOOL_ORGS = [
  'Institute Student Government (ISG)',
  'EARIST Technozette',
];

export const ORG_POSITIONS = [
  'Member',
  'President',
  'Vice President',
  'Secretary',
  'Treasurer',
  'Auditor',
  'Public Relations Officer',
];

export function schoolExists(level, name, location) {
  return (SCHOOLS_BY_LEVEL[level] || []).some((s) => s.name === name && `${s.city}, ${s.region}` === location);
}