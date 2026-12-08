// Static description of the five subjects for public pages (works before login).
// The live data (topics, questions) comes from the database.
export const SUBJECT_META = [
  { slug: 'math', brand: 'MATH WORLD', color: '#62B9F4', icon: 'calculator',
    name_kz: 'Математика', name_ru: 'Математика', name_en: 'Mathematics' },
  { slug: 'english', brand: 'ENGLISH WORLD', color: '#FF8295', icon: 'languages',
    name_kz: 'Ағылшын тілі', name_ru: 'Английский язык', name_en: 'English Language' },
  { slug: 'kazakh', brand: 'QAZAQ TILI', color: '#48C9B0', icon: 'book-open-text',
    name_kz: 'Қазақ тілі', name_ru: 'Казахский язык', name_en: 'Kazakh Language' },
  { slug: 'history', brand: 'HISTORY QUEST', color: '#FFB84D', icon: 'landmark',
    name_kz: 'Қазақстан тарихы', name_ru: 'История Казахстана', name_en: 'History of Kazakhstan' },
  { slug: 'biology', brand: 'BIOLAB 3D', color: '#3DBB7A', icon: 'microscope',
    name_kz: 'Биология', name_ru: 'Биология', name_en: 'Biology' },
] as const;
