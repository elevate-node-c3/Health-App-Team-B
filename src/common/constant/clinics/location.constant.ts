import { ClinicLocation } from '@modules/clinics/types/clinic-locations.type';

export const CLINIC_LOCATIONS: ClinicLocation[] = [
  // Alexandria
  { governorate: 'Alexandria', city: 'Kafr Abdo' },
  { governorate: 'Alexandria', city: 'Smouha' },
  { governorate: 'Alexandria', city: 'Stanley' },
  { governorate: 'Alexandria', city: 'Gleem' },
  { governorate: 'Alexandria', city: 'Sidi Gaber' },
  { governorate: 'Alexandria', city: 'Sporting' },
  { governorate: 'Alexandria', city: 'Miami' },
  { governorate: 'Alexandria', city: 'Mandara' },
  { governorate: 'Alexandria', city: 'Montaza' },
  { governorate: 'Alexandria', city: 'Agami' },
  { governorate: 'Alexandria', city: 'Borg El Arab' },
  { governorate: 'Alexandria', city: 'Moharam Bek' },
  { governorate: 'Alexandria', city: 'Roushdy' },
  { governorate: 'Alexandria', city: 'Fleming' },
  { governorate: 'Alexandria', city: 'Azarita' },

  // Cairo
  { governorate: 'Cairo', city: 'Maadi' },
  { governorate: 'Cairo', city: 'New Cairo' },
  { governorate: 'Cairo', city: 'Nasr City' },
  { governorate: 'Cairo', city: 'Heliopolis' },
  { governorate: 'Cairo', city: 'Zamalek' },
  { governorate: 'Cairo', city: 'Downtown Cairo' },
  { governorate: 'Cairo', city: 'Garden City' },
  { governorate: 'Cairo', city: 'Dokki' },
  { governorate: 'Cairo', city: 'Abbassia' },
  { governorate: 'Cairo', city: 'Ain Shams' },
  { governorate: 'Cairo', city: 'Shorouk City' },
  { governorate: 'Cairo', city: 'Badr City' },

  // Giza
  { governorate: 'Giza', city: 'Dokki' },
  { governorate: 'Giza', city: 'Mohandessin' },
  { governorate: 'Giza', city: 'Agouza' },
  { governorate: 'Giza', city: 'Haram' },
  { governorate: 'Giza', city: 'Faisal' },
  { governorate: 'Giza', city: '6th of October' },
  { governorate: 'Giza', city: 'Sheikh Zayed' },
  { governorate: 'Giza', city: 'Smart Village' },
  { governorate: 'Giza', city: 'Bulaq El Dakrour' },
  { governorate: 'Giza', city: 'Imbaba' },

  // Qalyubia
  { governorate: 'Qalyubia', city: 'Banha' },
  { governorate: 'Qalyubia', city: 'Shubra El Kheima' },
  { governorate: 'Qalyubia', city: 'Qalyub' },
  { governorate: 'Qalyubia', city: 'Kafr Shukr' },
  { governorate: 'Qalyubia', city: 'Toukh' },
  { governorate: 'Qalyubia', city: 'Obour City' },

  // Sharqia
  { governorate: 'Sharqia', city: 'Zagazig' },
  { governorate: 'Sharqia', city: '10th of Ramadan' },
  { governorate: 'Sharqia', city: 'Belbeis' },
  { governorate: 'Sharqia', city: 'Minya Al Qamh' },
  { governorate: 'Sharqia', city: 'Abu Kabir' },
  { governorate: 'Sharqia', city: 'Faqous' },

  // Dakahlia
  { governorate: 'Dakahlia', city: 'Mansoura' },
  { governorate: 'Dakahlia', city: 'Talkha' },
  { governorate: 'Dakahlia', city: 'Mit Ghamr' },
  { governorate: 'Dakahlia', city: 'Dekernes' },
  { governorate: 'Dakahlia', city: 'Sherbin' },
  { governorate: 'Dakahlia', city: 'Aga' },

  // Gharbia
  { governorate: 'Gharbia', city: 'Tanta' },
  { governorate: 'Gharbia', city: 'Mahalla El Kubra' },
  { governorate: 'Gharbia', city: 'Kafr El Zayat' },
  { governorate: 'Gharbia', city: 'Zefta' },
  { governorate: 'Gharbia', city: 'Santa' },
  { governorate: 'Gharbia', city: 'Basyoun' },

  // Monufia
  { governorate: 'Monufia', city: 'Shebin El Kom' },
  { governorate: 'Monufia', city: 'Menouf' },
  { governorate: 'Monufia', city: 'Ashmoun' },
  { governorate: 'Monufia', city: 'Sadat City' },
  { governorate: 'Monufia', city: 'Tala' },
  { governorate: 'Monufia', city: 'Berket El Sab' },

  // Beheira
  { governorate: 'Beheira', city: 'Damanhur' },
  { governorate: 'Beheira', city: 'Kafr El Dawwar' },
  { governorate: 'Beheira', city: 'Rashid' },
  { governorate: 'Beheira', city: 'Edku' },
  { governorate: 'Beheira', city: 'Abu Hummus' },
  { governorate: 'Beheira', city: 'Hosh Essa' },

  // Kafr El Sheikh
  { governorate: 'Kafr El Sheikh', city: 'Kafr El Sheikh' },
  { governorate: 'Kafr El Sheikh', city: 'Desouk' },
  { governorate: 'Kafr El Sheikh', city: 'Baltim' },
  { governorate: 'Kafr El Sheikh', city: 'Fouh' },
  { governorate: 'Kafr El Sheikh', city: 'Metoubes' },

  // Port Said
  { governorate: 'Port Said', city: 'Port Said' },
  { governorate: 'Port Said', city: 'Port Fouad' },

  // Ismailia
  { governorate: 'Ismailia', city: 'Ismailia' },
  { governorate: 'Ismailia', city: 'Fayed' },
  { governorate: 'Ismailia', city: 'Qantara' },
  { governorate: 'Ismailia', city: 'Abu Suwir' },

  // Suez
  { governorate: 'Suez', city: 'Suez' },
  { governorate: 'Suez', city: 'Ain Sokhna' },

  // Faiyum
  { governorate: 'Faiyum', city: 'Faiyum' },
  { governorate: 'Faiyum', city: 'Sinnuris' },
  { governorate: 'Faiyum', city: 'Tamiya' },
  { governorate: 'Faiyum', city: 'Ibshaway' },
  { governorate: 'Faiyum', city: 'Youssef El Seddik' },

  // Beni Suef
  { governorate: 'Beni Suef', city: 'Beni Suef' },
  { governorate: 'Beni Suef', city: 'Al Wasta' },
  { governorate: 'Beni Suef', city: 'Nasser' },
  { governorate: 'Beni Suef', city: 'Biba' },
  { governorate: 'Beni Suef', city: 'Ihnasia' },

  // Minya
  { governorate: 'Minya', city: 'Minya' },
  { governorate: 'Minya', city: 'Mallawi' },
  { governorate: 'Minya', city: 'Samalut' },
  { governorate: 'Minya', city: 'Maghagha' },
  { governorate: 'Minya', city: 'Beni Mazar' },
  { governorate: 'Minya', city: 'Abu Qurqas' },

  // Assiut
  { governorate: 'Assiut', city: 'Assiut' },
  { governorate: 'Assiut', city: 'Dairut' },
  { governorate: 'Assiut', city: 'Manfalut' },
  { governorate: 'Assiut', city: 'Qusiya' },
  { governorate: 'Assiut', city: 'Abnub' },

  // Sohag
  { governorate: 'Sohag', city: 'Sohag' },
  { governorate: 'Sohag', city: 'Akhmim' },
  { governorate: 'Sohag', city: 'Girga' },
  { governorate: 'Sohag', city: 'Tahta' },
  { governorate: 'Sohag', city: 'El Balyana' },
  { governorate: 'Sohag', city: 'Al Maragha' },

  // Qena
  { governorate: 'Qena', city: 'Qena' },
  { governorate: 'Qena', city: 'Nag Hammadi' },
  { governorate: 'Qena', city: 'Qus' },
  { governorate: 'Qena', city: 'Dishna' },
  { governorate: 'Qena', city: 'Abu Tesht' },

  // Luxor
  { governorate: 'Luxor', city: 'Luxor' },
  { governorate: 'Luxor', city: 'Esna' },
  { governorate: 'Luxor', city: 'Armant' },
  { governorate: 'Luxor', city: 'Al Bayadiyah' },

  // Aswan
  { governorate: 'Aswan', city: 'Aswan' },
  { governorate: 'Aswan', city: 'Kom Ombo' },
  { governorate: 'Aswan', city: 'Edfu' },
  { governorate: 'Aswan', city: 'Daraw' },

  // Red Sea
  { governorate: 'Red Sea', city: 'Hurghada' },
  { governorate: 'Red Sea', city: 'El Gouna' },
  { governorate: 'Red Sea', city: 'Safaga' },
  { governorate: 'Red Sea', city: 'Marsa Alam' },
  { governorate: 'Red Sea', city: 'Quseir' },

  // North Sinai
  { governorate: 'North Sinai', city: 'Arish' },
  { governorate: 'North Sinai', city: 'Sheikh Zuweid' },
  { governorate: 'North Sinai', city: 'Rafah' },
  { governorate: 'North Sinai', city: 'Bir al-Abd' },

  // South Sinai
  { governorate: 'South Sinai', city: 'Sharm El Sheikh' },
  { governorate: 'South Sinai', city: 'Dahab' },
  { governorate: 'South Sinai', city: 'Nuweiba' },
  { governorate: 'South Sinai', city: 'Taba' },
  { governorate: 'South Sinai', city: 'Saint Catherine' },

  // Matrouh
  { governorate: 'Matrouh', city: 'Marsa Matrouh' },
  { governorate: 'Matrouh', city: 'El Alamein' },
  { governorate: 'Matrouh', city: 'Sidi Abdel Rahman' },
  { governorate: 'Matrouh', city: 'Siwa' },

  // New Valley
  { governorate: 'New Valley', city: 'Kharga' },
  { governorate: 'New Valley', city: 'Dakhla' },
  { governorate: 'New Valley', city: 'Farafra' },
  { governorate: 'New Valley', city: 'Baris' },
];
