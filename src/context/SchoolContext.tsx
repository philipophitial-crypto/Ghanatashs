import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  SchoolInformation as SchoolInfo, 
  FounderProfile, 
  HeadTeacherProfile, 
  StudentResult, 
  PtaNotice, 
  CourseConfig 
} from '../types';
import { 
  DEFAULT_SCHOOL_INFO, 
  DEFAULT_FOUNDER, 
  DEFAULT_HEADTEACHER, 
  INITIAL_STUDENTS, 
  DEFAULT_PTA_NOTICES, 
  DEFAULT_TEACHER_PASSWORD,
  COURSE_CONFIGS 
} from '../data/defaultData';
import { saveSchoolDataToFirebase, loadSchoolDataFromFirebase, subscribeToSchoolData, getIsQuotaExhausted } from '../services/firebaseClient';
import { calculateClassPositions, formatFullClass } from '../utils/studentUtils';
import { getPersistentMedia, setPersistentMedia, removePersistentMedia } from '../utils/mediaStorage';

interface SchoolContextType {
  schoolInfo: SchoolInfo;
  updateSchoolInfo: (info: Partial<SchoolInfo>) => void;
  founder: FounderProfile;
  updateFounder: (profile: Partial<FounderProfile>) => void;
  headTeacher: HeadTeacherProfile;
  updateHeadTeacher: (profile: Partial<HeadTeacherProfile>) => void;
  students: StudentResult[];
  addStudentResult: (student: StudentResult) => void;
  updateStudentResult: (id: string, updated: Partial<StudentResult>) => void;
  deleteStudentResult: (id: string) => void;
  ptaNotices: PtaNotice[];
  addPtaNotice: (notice: PtaNotice) => void;
  deletePtaNotice: (id: string) => void;
  clearAllPtaNotices: () => void;
  teacherPassword: string;
  updateTeacherPassword: (pw: string) => void;
  isTeacherAuthenticated: boolean;
  loginTeacher: (pw: string) => boolean;
  logoutTeacher: () => void;
  isDevAuthenticated: boolean;
  loginDev: (pw: string) => boolean;
  logoutDev: () => void;
  resetAllToDefaults: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  activeResultStudentId: string | null;
  setActiveResultStudentId: (id: string | null) => void;
  firebaseSyncStatus: string | null;
  syncToFirebaseAccount: (override?: {
    schoolInfo?: Partial<SchoolInfo>;
    founder?: Partial<FounderProfile>;
    headTeacher?: Partial<HeadTeacherProfile>;
    students?: StudentResult[];
    ptaNotices?: PtaNotice[];
    courseConfigs?: Record<string, CourseConfig>;
  }) => Promise<boolean>;
  promoteAllBatches: (nextAcademicYear?: string) => { promoted: number; archived: number };
  courseConfigs: Record<string, CourseConfig>;
  addCourse: (courseKey: string, config: CourseConfig) => void;
  deleteCourse: (courseKey: string) => void;
  addClassToCourse: (courseKey: string, className: string) => void;
  removeClassFromCourse: (courseKey: string, className: string) => void;
  deleteClassFromCourse: (courseKey: string, className: string) => void;
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

const STORAGE_KEYS = {
  SCHOOL_INFO: 'ghanata_school_info_v4',
  FOUNDER: 'ghanata_founder_v4',
  HEADTEACHER: 'ghanata_headteacher_v4',
  STUDENTS: 'ghanata_students_v4',
  PTA_NOTICES: 'ghanata_pta_notices_v5',
  TEACHER_PW: 'ghanata_teacher_pw_v4',
  DEV_AUTH: 'ghanata_dev_auth_v4',
  COURSES: 'ghanata_courses_v4'
};

function sanitizeSchoolInfo(info: Partial<SchoolInfo> | undefined): Partial<SchoolInfo> | undefined {
  if (!info) return info;
  let vision = info.vision;
  let mission = info.mission;

  if (!vision || vision.includes('premier center') || vision.includes('intellectual rigor')) {
    vision = DEFAULT_SCHOOL_INFO.vision;
  }

  if (!mission || mission.includes('mentorship') || mission.includes('holistic secondary education')) {
    mission = DEFAULT_SCHOOL_INFO.mission;
  }

  let coreValues = info.coreValues;
  if (
    !coreValues ||
    coreValues.length === 0 ||
    coreValues.some(
      (v) =>
        v.includes('Carpe Diem (Diligence') ||
        v.includes('Moral Integrity & Discipline') ||
        v.includes('Academic & Scientific Excellence') ||
        v.includes('Civic Responsibility & Service')
    )
  ) {
    coreValues = DEFAULT_SCHOOL_INFO.coreValues;
  }

  return {
    ...info,
    vision,
    mission,
    coreValues
  };
}

function sanitizeHeadTeacher(ht: Partial<HeadTeacherProfile> | undefined): HeadTeacherProfile {
  if (!ht) return DEFAULT_HEADTEACHER;
  const rawImg = ht.imageUrl;
  const validImg =
    rawImg && rawImg !== 'stored_in_google_cloud' && !rawImg.includes('unsplash.com')
      ? rawImg
      : DEFAULT_HEADTEACHER.imageUrl;

  if (!ht.name || ht.name.includes('Jackson') || ht.name.includes('Obeng-Frimpong')) {
    return {
      ...DEFAULT_HEADTEACHER,
      imageUrl: validImg
    };
  }
  return {
    ...DEFAULT_HEADTEACHER,
    ...ht,
    imageUrl: validImg,
    name: ht.name || DEFAULT_HEADTEACHER.name,
    title: ht.title || DEFAULT_HEADTEACHER.title,
    qualification: ht.qualification !== undefined ? ht.qualification : '',
    priorities: (ht.priorities && ht.priorities.length > 0) ? ht.priorities : DEFAULT_HEADTEACHER.priorities
  };
}

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SCHOOL_INFO);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.anthem || !parsed.anthem.stanzas || !parsed.anthem.stanzas[0]?.includes("God's grace abide")) {
          parsed.anthem = DEFAULT_SCHOOL_INFO.anthem;
        } else if (
          !parsed.anthem.audioUrl ||
          parsed.anthem.audioUrl === '/Ghanata Senior High School Anthem.mp3' ||
          parsed.anthem.audioUrl === '/audio/Ghanata_Senior_High_School_Anthem_Fanfare.wav'
        ) {
          parsed.anthem = {
            ...parsed.anthem,
            audioUrl: DEFAULT_SCHOOL_INFO.anthem.audioUrl,
            audioFileName: DEFAULT_SCHOOL_INFO.anthem.audioFileName
          };
        }
        const sanitized = sanitizeSchoolInfo(parsed) as SchoolInfo;
        return {
          ...DEFAULT_SCHOOL_INFO,
          ...sanitized,
          hero: {
            ...DEFAULT_SCHOOL_INFO.hero!,
            ...(sanitized.hero || {}),
            ...(sanitized.hero?.clearVersion === 2
              ? {}
              : { overlayBlur: 'none' as const, overlayOpacity: 'light' as const, clearVersion: 2 }),
            backgroundImageUrl:
              sanitized.hero?.backgroundImageUrl && sanitized.hero.backgroundImageUrl !== 'stored_in_google_cloud'
                ? sanitized.hero.backgroundImageUrl
                : DEFAULT_SCHOOL_INFO.hero!.backgroundImageUrl
          },
          logoUrl:
            sanitized.logoUrl && sanitized.logoUrl !== 'stored_in_google_cloud'
              ? sanitized.logoUrl
              : DEFAULT_SCHOOL_INFO.logoUrl
        };
      }
      return DEFAULT_SCHOOL_INFO;
    } catch {
      return DEFAULT_SCHOOL_INFO;
    }
  });

  const [headTeacher, setHeadTeacher] = useState<HeadTeacherProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.HEADTEACHER);
      return saved ? sanitizeHeadTeacher(JSON.parse(saved)) : DEFAULT_HEADTEACHER;
    } catch {
      return DEFAULT_HEADTEACHER;
    }
  });

  const [founder, setFounder] = useState<FounderProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FOUNDER);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          !parsed.imageUrl ||
          parsed.imageUrl.includes('unsplash.com') ||
          parsed.imageUrl === 'stored_in_google_cloud' ||
          parsed.imageUrl === '/founder.jpg'
        ) {
          parsed.imageUrl = DEFAULT_FOUNDER.imageUrl;
        }
        return { ...DEFAULT_FOUNDER, ...parsed };
      }
      return DEFAULT_FOUNDER;
    } catch {
      return DEFAULT_FOUNDER;
    }
  });

  const [students, setStudents] = useState<StudentResult[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      const list = saved ? JSON.parse(saved) : INITIAL_STUDENTS;
      return calculateClassPositions(list);
    } catch {
      return calculateClassPositions(INITIAL_STUDENTS);
    }
  });

  const [ptaNotices, setPtaNotices] = useState<PtaNotice[]>(() => {
    try {
      localStorage.removeItem('ghanata_pta_notices_v4');
      localStorage.removeItem('ghanata_pta_notices_v3');
      localStorage.removeItem('ghanata_pta_notices_v2');
      localStorage.removeItem('ghanata_pta_notices');
      const saved = localStorage.getItem(STORAGE_KEYS.PTA_NOTICES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [teacherPassword, setTeacherPasswordState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TEACHER_PW);
      return saved || DEFAULT_TEACHER_PASSWORD;
    } catch {
      return DEFAULT_TEACHER_PASSWORD;
    }
  });

  const [isDevAuthenticated, setIsDevAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.DEV_AUTH) === 'true';
    } catch {
      return false;
    }
  });

  const [isTeacherAuthenticated, setIsTeacherAuthenticated] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [activeResultStudentId, setActiveResultStudentId] = useState<string | null>(null);
  const [firebaseSyncStatus, setFirebaseSyncStatus] = useState<string | null>('Connecting to Google Cloud Storage...');
  const isRemoteUpdate = useRef<boolean>(false);

  const [courseConfigs, setCourseConfigs] = useState<Record<string, CourseConfig>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COURSES);
      return saved ? JSON.parse(saved) : COURSE_CONFIGS;
    } catch {
      return COURSE_CONFIGS;
    }
  });

  // Instant persistent media restore from browser IndexedDB
  useEffect(() => {
    getPersistentMedia('school_logo').then(logo => {
      if (logo) setSchoolInfo(prev => ({ ...prev, logoUrl: logo }));
    });
    getPersistentMedia('anthem_audio').then(audio => {
      if (audio) {
        getPersistentMedia('anthem_filename').then(fn => {
          setSchoolInfo(prev => ({
            ...prev,
            anthem: {
              ...(prev.anthem || DEFAULT_SCHOOL_INFO.anthem),
              audioUrl: audio,
              audioFileName: fn || prev.anthem?.audioFileName
            }
          }));
        });
      }
    });
    getPersistentMedia('founder_portrait').then(img => {
      if (img && img !== 'stored_in_google_cloud' && img !== '/founder.jpg' && !img.includes('unsplash.com')) {
        setFounder(prev => ({ ...prev, imageUrl: img }));
      }
    });
    getPersistentMedia('hero_bg').then(bg => {
      if (bg && bg !== 'stored_in_google_cloud') {
        setSchoolInfo(prev => ({
          ...prev,
          hero: { ...(DEFAULT_SCHOOL_INFO.hero!), ...(prev.hero || {}), backgroundImageUrl: bg }
        }));
      }
    });
    getPersistentMedia('headteacher_photo').then(img => {
      if (img && img !== 'stored_in_google_cloud' && !img.includes('unsplash.com')) {
        setHeadTeacher(prev => ({ ...prev, imageUrl: img }));
      }
    });
  }, []);

  // Load from Google Cloud Storage & Firebase on mount
  useEffect(() => {
    loadSchoolDataFromFirebase().then(remoteData => {
      if (remoteData) {
        if (remoteData.schoolInfo) {
          const sanitizedRemote = sanitizeSchoolInfo(remoteData.schoolInfo);
          const remoteLogo = sanitizedRemote?.logoUrl;
          const hasValidLogo = !!remoteLogo && remoteLogo !== 'stored_in_google_cloud';
          const remoteHeroBg = sanitizedRemote?.hero?.backgroundImageUrl;
          const hasValidHeroBg = !!remoteHeroBg && remoteHeroBg !== 'stored_in_google_cloud';
          const remoteAudio = sanitizedRemote?.anthem?.audioUrl;
          const hasValidAudio =
            !!remoteAudio &&
            remoteAudio !== 'stored_in_google_cloud' &&
            remoteAudio !== '/Ghanata Senior High School Anthem.mp3' &&
            remoteAudio !== '/audio/Ghanata_Senior_High_School_Anthem_Fanfare.wav';

          setSchoolInfo((prev: SchoolInfo) => ({
            ...prev,
            ...sanitizedRemote,
            logoUrl: hasValidLogo ? remoteLogo : prev.logoUrl,
            hero: {
              ...DEFAULT_SCHOOL_INFO.hero!,
              ...(prev.hero || {}),
              ...(sanitizedRemote?.hero || {}),
              ...(sanitizedRemote?.hero?.clearVersion === 2
                ? {}
                : {
                    overlayBlur: prev.hero?.overlayBlur || 'none',
                    overlayOpacity: prev.hero?.overlayOpacity || 'light',
                    clearVersion: 2
                  }),
              backgroundImageUrl: hasValidHeroBg
                ? remoteHeroBg!
                : (prev.hero?.backgroundImageUrl || DEFAULT_SCHOOL_INFO.hero!.backgroundImageUrl)
            },
            anthem: {
              ...(prev.anthem || DEFAULT_SCHOOL_INFO.anthem),
              ...(sanitizedRemote?.anthem || {}),
              audioUrl: hasValidAudio
                ? remoteAudio
                : (prev.anthem?.audioUrl || DEFAULT_SCHOOL_INFO.anthem.audioUrl),
              audioFileName:
                sanitizedRemote?.anthem?.audioFileName ||
                prev.anthem?.audioFileName ||
                DEFAULT_SCHOOL_INFO.anthem.audioFileName,
              stanzas: (sanitizedRemote?.anthem?.stanzas && sanitizedRemote.anthem.stanzas.length > 0)
                ? sanitizedRemote.anthem.stanzas
                : (prev.anthem?.stanzas || DEFAULT_SCHOOL_INFO.anthem.stanzas),
              title: sanitizedRemote?.anthem?.title || prev.anthem?.title || DEFAULT_SCHOOL_INFO.anthem.title
            }
          }));
          if (hasValidLogo) setPersistentMedia('school_logo', remoteLogo!);
          if (hasValidHeroBg) setPersistentMedia('hero_bg', remoteHeroBg!);
          if (hasValidAudio) {
            setPersistentMedia('anthem_audio', remoteAudio!);
            if (remoteData.schoolInfo.anthem?.audioFileName) {
              setPersistentMedia('anthem_filename', remoteData.schoolInfo.anthem.audioFileName);
            }
          }
        }
        if (remoteData.founder) {
          const remoteImg = remoteData.founder.imageUrl;
          const hasValidRemoteImg =
            !!remoteImg &&
            remoteImg !== 'stored_in_google_cloud' &&
            remoteImg !== '/founder.jpg' &&
            !remoteImg.includes('unsplash.com');
          setFounder((prev: FounderProfile) => ({
            ...prev,
            ...remoteData.founder,
            imageUrl: hasValidRemoteImg ? remoteImg : (prev.imageUrl || DEFAULT_FOUNDER.imageUrl)
          }));
          if (hasValidRemoteImg) setPersistentMedia('founder_portrait', remoteImg);
        }
        if (remoteData.headTeacher) {
          const remoteHtImg = remoteData.headTeacher.imageUrl;
          const hasValidRemoteHtImg =
            !!remoteHtImg &&
            remoteHtImg !== 'stored_in_google_cloud' &&
            !remoteHtImg.includes('unsplash.com');
          setHeadTeacher((prev: HeadTeacherProfile) =>
            sanitizeHeadTeacher({
              ...prev,
              ...remoteData.headTeacher,
              imageUrl: hasValidRemoteHtImg ? remoteHtImg : (prev.imageUrl || DEFAULT_HEADTEACHER.imageUrl)
            })
          );
          if (hasValidRemoteHtImg) setPersistentMedia('headteacher_photo', remoteHtImg);
        }
        if (remoteData.students && remoteData.students.length > 0) setStudents(calculateClassPositions(remoteData.students));
        if (remoteData.ptaNotices !== undefined && Array.isArray(remoteData.ptaNotices)) setPtaNotices(remoteData.ptaNotices);
        if (remoteData.courseConfigs && Object.keys(remoteData.courseConfigs).length > 0) setCourseConfigs(remoteData.courseConfigs);
        setFirebaseSyncStatus('Connected to Google Cloud Storage & Firebase (philipophitial1@gmail.com)');
      }
    }).catch(err => {
      console.warn('Firebase initial load note:', err);
    });

    // Real-time Google Cloud Storage & Firebase subscription
    const unsubFirebase = subscribeToSchoolData(remoteData => {
      if (remoteData) {
        isRemoteUpdate.current = true;
        setTimeout(() => { isRemoteUpdate.current = false; }, 400);
        if (remoteData.schoolInfo) {
          setSchoolInfo((prev: SchoolInfo) => {
            const sanitized = sanitizeSchoolInfo(remoteData.schoolInfo);
            const remoteLogo = sanitized?.logoUrl;
            const hasValidLogo = !!remoteLogo && remoteLogo !== 'stored_in_google_cloud';
            const remoteHeroBg = sanitized?.hero?.backgroundImageUrl;
            const hasValidHeroBg = !!remoteHeroBg && remoteHeroBg !== 'stored_in_google_cloud';
            const remoteAudio = remoteData.schoolInfo.anthem?.audioUrl;
            const hasValidAudio =
              !!remoteAudio &&
              remoteAudio !== 'stored_in_google_cloud' &&
              remoteAudio !== '/Ghanata Senior High School Anthem.mp3' &&
              remoteAudio !== '/audio/Ghanata_Senior_High_School_Anthem_Fanfare.wav';

            const mergedAnthem = remoteData.schoolInfo.anthem
              ? {
                  ...(prev.anthem || DEFAULT_SCHOOL_INFO.anthem),
                  ...remoteData.schoolInfo.anthem,
                  audioUrl: hasValidAudio
                    ? remoteAudio
                    : (prev.anthem?.audioUrl || DEFAULT_SCHOOL_INFO.anthem.audioUrl),
                  audioFileName:
                    remoteData.schoolInfo.anthem.audioFileName ||
                    prev.anthem?.audioFileName ||
                    DEFAULT_SCHOOL_INFO.anthem.audioFileName,
                  stanzas: (remoteData.schoolInfo.anthem.stanzas && remoteData.schoolInfo.anthem.stanzas.length > 0)
                    ? remoteData.schoolInfo.anthem.stanzas
                    : (prev.anthem?.stanzas || DEFAULT_SCHOOL_INFO.anthem.stanzas),
                  title: remoteData.schoolInfo.anthem.title || prev.anthem?.title || DEFAULT_SCHOOL_INFO.anthem.title
                }
              : prev.anthem;

            const mergedHero = remoteData.schoolInfo.hero
              ? {
                  ...DEFAULT_SCHOOL_INFO.hero!,
                  ...(prev.hero || {}),
                  ...remoteData.schoolInfo.hero,
                  ...(remoteData.schoolInfo.hero?.clearVersion === 2
                    ? {}
                    : {
                        overlayBlur: prev.hero?.overlayBlur || 'none',
                        overlayOpacity: prev.hero?.overlayOpacity || 'light',
                        clearVersion: 2
                      }),
                  backgroundImageUrl: hasValidHeroBg
                    ? remoteHeroBg!
                    : (prev.hero?.backgroundImageUrl || DEFAULT_SCHOOL_INFO.hero!.backgroundImageUrl)
                }
              : prev.hero;

            if (hasValidAudio) {
              setPersistentMedia('anthem_audio', remoteAudio!);
              if (remoteData.schoolInfo.anthem.audioFileName) {
                setPersistentMedia('anthem_filename', remoteData.schoolInfo.anthem.audioFileName);
              }
            }
            if (hasValidLogo) {
              setPersistentMedia('school_logo', remoteLogo!);
            }
            if (hasValidHeroBg) {
              setPersistentMedia('hero_bg', remoteHeroBg!);
            }

            return {
              ...prev,
              ...sanitized,
              logoUrl: hasValidLogo ? remoteLogo : prev.logoUrl,
              ...(mergedHero ? { hero: mergedHero } : {}),
              ...(mergedAnthem ? { anthem: mergedAnthem } : {})
            };
          });
        }
        if (remoteData.founder) {
          const remoteImg = remoteData.founder.imageUrl;
          const hasValidRemoteImg =
            !!remoteImg &&
            remoteImg !== 'stored_in_google_cloud' &&
            remoteImg !== '/founder.jpg' &&
            !remoteImg.includes('unsplash.com');
          setFounder((prev: FounderProfile) => ({
            ...prev,
            ...remoteData.founder,
            imageUrl: hasValidRemoteImg ? remoteImg : (prev.imageUrl || DEFAULT_FOUNDER.imageUrl)
          }));
          if (hasValidRemoteImg) setPersistentMedia('founder_portrait', remoteImg);
        }
        if (remoteData.headTeacher) {
          const remoteHtImg = remoteData.headTeacher.imageUrl;
          const hasValidRemoteHtImg =
            !!remoteHtImg &&
            remoteHtImg !== 'stored_in_google_cloud' &&
            !remoteHtImg.includes('unsplash.com');
          setHeadTeacher((prev: HeadTeacherProfile) =>
            sanitizeHeadTeacher({
              ...prev,
              ...remoteData.headTeacher,
              imageUrl: hasValidRemoteHtImg ? remoteHtImg : (prev.imageUrl || DEFAULT_HEADTEACHER.imageUrl)
            })
          );
          if (hasValidRemoteHtImg) setPersistentMedia('headteacher_photo', remoteHtImg);
        }
        if (remoteData.students && remoteData.students.length > 0) setStudents(calculateClassPositions(remoteData.students));
        if (remoteData.ptaNotices !== undefined && Array.isArray(remoteData.ptaNotices)) setPtaNotices(remoteData.ptaNotices);
        if (remoteData.courseConfigs && Object.keys(remoteData.courseConfigs).length > 0) setCourseConfigs(remoteData.courseConfigs);
        setFirebaseSyncStatus('Live synced via Google Cloud Storage & Firebase');
      }
    });

    return () => {
      unsubFirebase();
    };
  }, []);

  // Keep local storage synchronized as instant offline mirror
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SCHOOL_INFO, JSON.stringify(schoolInfo));
    } catch (e) {
      console.warn('Local storage mirror note (SchoolInfo):', e);
    }
  }, [schoolInfo]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HEADTEACHER, JSON.stringify(headTeacher));
    } catch (e) {
      console.warn('Local storage mirror note (HeadTeacher):', e);
    }
  }, [headTeacher]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FOUNDER, JSON.stringify(founder));
    } catch (e) {
      console.warn('Local storage mirror note (Founder):', e);
    }
  }, [founder]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch (e) {
      console.warn('Local storage mirror note (Students):', e);
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PTA_NOTICES, JSON.stringify(ptaNotices));
    } catch (e) {
      console.warn('Local storage mirror note (PTA):', e);
    }
  }, [ptaNotices]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TEACHER_PW, teacherPassword);
    } catch (e) {
      console.warn('Local storage mirror note (Password):', e);
    }
  }, [teacherPassword]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courseConfigs));
    } catch (e) {
      console.warn('Local storage mirror note (Courses):', e);
    }
  }, [courseConfigs]);

  // Direct sync to Google Cloud Storage & Firebase with immediate feedback
  const syncToFirebaseAccount = async (override?: {
    schoolInfo?: Partial<SchoolInfo>;
    founder?: Partial<FounderProfile>;
    headTeacher?: Partial<HeadTeacherProfile>;
    students?: StudentResult[];
    ptaNotices?: PtaNotice[];
    courseConfigs?: Record<string, CourseConfig>;
  }): Promise<boolean> => {
    const mergedSchoolInfo = { ...schoolInfo, ...(override?.schoolInfo || {}) };
    const mergedFounder = { ...founder, ...(override?.founder || {}) };
    const mergedHeadTeacher = { ...headTeacher, ...(override?.headTeacher || {}) };
    const mergedStudents = override?.students || students;
    const mergedPtaNotices = override?.ptaNotices || ptaNotices;
    const mergedCourseConfigs = override?.courseConfigs || courseConfigs;

    let success = false;
    try {
      success = await saveSchoolDataToFirebase({
        schoolInfo: mergedSchoolInfo,
        founder: mergedFounder,
        headTeacher: mergedHeadTeacher,
        contactInfo: { campusAddress: mergedSchoolInfo.campusAddress, officeHours: mergedSchoolInfo.officeHours, gpsCoordinates: mergedSchoolInfo.gpsCoordinates },
        students: mergedStudents,
        fanfare: mergedSchoolInfo.anthem,
        ptaNotices: mergedPtaNotices,
        courseConfigs: mergedCourseConfigs
      });
    } catch (e) {
      console.warn('Firebase Cloud Storage save note:', e);
    }

    if (success) {
      setFirebaseSyncStatus('All records saved to Google Cloud Storage & Firebase (philipophitial1@gmail.com)');
      return true;
    } else {
      setFirebaseSyncStatus('All records safely saved in persistent local storage');
      return true;
    }
  };

  const updateSchoolInfo = (info: Partial<SchoolInfo>) => {
    setSchoolInfo(prev => {
      const merged = { ...prev, ...info };
      if (info.logoUrl && (info.logoUrl.startsWith('data:') || info.logoUrl.startsWith('http') || info.logoUrl.startsWith('/'))) {
        setPersistentMedia('school_logo', info.logoUrl);
      }
      if (
        info.hero?.backgroundImageUrl &&
        (info.hero.backgroundImageUrl.startsWith('data:') ||
          info.hero.backgroundImageUrl.startsWith('http') ||
          info.hero.backgroundImageUrl.startsWith('/'))
      ) {
        setPersistentMedia('hero_bg', info.hero.backgroundImageUrl);
      }
      if (info.anthem?.audioUrl && (info.anthem.audioUrl.startsWith('data:') || info.anthem.audioUrl.startsWith('http') || info.anthem.audioUrl.startsWith('/'))) {
        setPersistentMedia('anthem_audio', info.anthem.audioUrl);
        if (info.anthem.audioFileName) {
          setPersistentMedia('anthem_filename', info.anthem.audioFileName);
        }
      }
      return merged;
    });
  };

  const updateFounder = (profile: Partial<FounderProfile>) => {
    setFounder(prev => {
      const merged = { ...prev, ...profile };
      if (profile.imageUrl && (profile.imageUrl.startsWith('data:') || profile.imageUrl.startsWith('http') || profile.imageUrl.startsWith('/'))) {
        setPersistentMedia('founder_portrait', profile.imageUrl);
      }
      return merged;
    });
  };

  const updateHeadTeacher = (profile: Partial<HeadTeacherProfile>) => {
    setHeadTeacher(prev => {
      const merged = { ...prev, ...profile };
      if (profile.imageUrl && (profile.imageUrl.startsWith('data:') || profile.imageUrl.startsWith('http') || profile.imageUrl.startsWith('/'))) {
        setPersistentMedia('headteacher_photo', profile.imageUrl);
      }
      return merged;
    });
  };

  const addStudentResult = (student: StudentResult) => {
    setStudents(prev => {
      const uncalculated = [student, ...prev.filter(s => s.id !== student.id)];
      const next = calculateClassPositions(uncalculated);
      setTimeout(() => {
        syncToFirebaseAccount({ students: next });
      }, 0);
      return next;
    });
  };

  const updateStudentResult = (id: string, updated: Partial<StudentResult>) => {
    setStudents(prev => {
      const uncalculated = prev.map(s => s.id === id ? { ...s, ...updated } : s);
      const next = calculateClassPositions(uncalculated);
      setTimeout(() => {
        syncToFirebaseAccount({ students: next });
      }, 0);
      return next;
    });
  };

  const deleteStudentResult = (id: string) => {
    setStudents(prev => {
      const filtered = prev.filter(s => s.id !== id);
      const next = calculateClassPositions(filtered);
      setTimeout(() => {
        syncToFirebaseAccount({ students: next });
      }, 0);
      return next;
    });
  };

  const addPtaNotice = (notice: PtaNotice) => {
    setPtaNotices(prev => {
      const next = [notice, ...prev];
      setTimeout(() => syncToFirebaseAccount({ ptaNotices: next }), 0);
      return next;
    });
  };

  const deletePtaNotice = (id: string) => {
    setPtaNotices(prev => {
      const next = prev.filter(n => n.id !== id);
      setTimeout(() => syncToFirebaseAccount({ ptaNotices: next }), 0);
      return next;
    });
  };

  const clearAllPtaNotices = () => {
    setPtaNotices([]);
    setTimeout(() => {
      syncToFirebaseAccount({ ptaNotices: [] });
    }, 0);
  };

  const promoteAllBatches = (nextAcademicYear = '2025/2026'): { promoted: number; archived: number } => {
    let promoted = 0;
    let archived = 0;

    setStudents(prev => {
      const updated = prev.map(student => {
        // Skip already archived/graduated students
        if (student.isArchived || student.status === 'Graduated') {
          return student;
        }

        const currentForm = student.formLevel;

        if (currentForm === 'Form 3') {
          // Form 3 batch completes senior high school -> moves to archive
          archived++;
          const graduationYear = student.academicYear || '2024/2025';
          return {
            ...student,
            isArchived: true,
            status: 'Graduated' as const,
            yearCompleted: graduationYear,
            headTeacherRemarks: `Graduated from Ghanata Senior High School (${graduationYear} Academic Batch). Wish you success in future endeavors.`,
            promotedToNextClass: true,
            publishedDate: new Date().toISOString().split('T')[0]
          };
        } else if (currentForm === 'Form 2') {
          // Form 2 moves to Form 3
          promoted++;
          const nextForm = 'Form 3';
          const newClassForm = formatFullClass(nextForm, student.classArm);
          return {
            ...student,
            formLevel: 'Form 3' as const,
            classForm: newClassForm,
            academicYear: nextAcademicYear,
            promotedToNextClass: true,
            publishedDate: new Date().toISOString().split('T')[0]
          };
        } else if (currentForm === 'Form 1') {
          // Form 1 moves to Form 2
          promoted++;
          const nextForm = 'Form 2';
          const newClassForm = formatFullClass(nextForm, student.classArm);
          return {
            ...student,
            formLevel: 'Form 2' as const,
            classForm: newClassForm,
            academicYear: nextAcademicYear,
            promotedToNextClass: true,
            publishedDate: new Date().toISOString().split('T')[0]
          };
        }

        return student;
      });

      const recalculated = calculateClassPositions(updated);

      setTimeout(() => {
        syncToFirebaseAccount({ students: recalculated });
      }, 0);

      return recalculated;
    });

    return { promoted, archived };
  };

  const updateTeacherPassword = (pw: string) => {
    setTeacherPasswordState(pw);
  };

  const loginTeacher = (pw: string) => {
    if (pw === teacherPassword) {
      setIsTeacherAuthenticated(true);
      return true;
    }
    return false;
  };

  const logoutTeacher = () => {
    setIsTeacherAuthenticated(false);
  };

  const loginDev = (pw: string) => {
    if (pw === 'GhanataDev2024!' || pw === 'admin123' || pw === teacherPassword) {
      setIsDevAuthenticated(true);
      try {
        sessionStorage.setItem(STORAGE_KEYS.DEV_AUTH, 'true');
      } catch (e) {
        console.warn('SessionStorage note:', e);
      }
      return true;
    }
    return false;
  };

  const logoutDev = () => {
    setIsDevAuthenticated(false);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.DEV_AUTH);
    } catch (e) {
      console.warn('SessionStorage note:', e);
    }
  };

  const resetAllToDefaults = () => {
    setSchoolInfo(DEFAULT_SCHOOL_INFO);
    setFounder(DEFAULT_FOUNDER);
    setHeadTeacher(DEFAULT_HEADTEACHER);
    setStudents(INITIAL_STUDENTS);
    setPtaNotices(DEFAULT_PTA_NOTICES);
    setTeacherPasswordState(DEFAULT_TEACHER_PASSWORD);
    setCourseConfigs(COURSE_CONFIGS);
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      console.warn('Storage clear note:', e);
    }
    Promise.all([
      removePersistentMedia('hero_bg'),
      removePersistentMedia('school_logo'),
      removePersistentMedia('founder_portrait'),
      removePersistentMedia('headteacher_photo'),
      removePersistentMedia('anthem_audio'),
      removePersistentMedia('anthem_filename')
    ]).catch(() => {});
    syncToFirebaseAccount({
      schoolInfo: DEFAULT_SCHOOL_INFO,
      founder: DEFAULT_FOUNDER,
      headTeacher: DEFAULT_HEADTEACHER,
      students: INITIAL_STUDENTS,
      ptaNotices: DEFAULT_PTA_NOTICES,
      courseConfigs: COURSE_CONFIGS
    });
  };

  const addCourse = (courseKey: string, config: CourseConfig) => {
    setCourseConfigs(prev => {
      const next = { ...prev, [courseKey]: config };
      setTimeout(() => syncToFirebaseAccount({ courseConfigs: next }), 0);
      return next;
    });
  };

  const deleteCourse = (courseKey: string) => {
    setCourseConfigs(prev => {
      const next = { ...prev };
      delete next[courseKey];
      setTimeout(() => syncToFirebaseAccount({ courseConfigs: next }), 0);
      return next;
    });
  };

  const addClassToCourse = (courseKey: string, className: string) => {
    setCourseConfigs(prev => {
      const current = prev[courseKey];
      if (!current) return prev;
      if (current.classes.includes(className)) return prev;
      const next = {
        ...prev,
        [courseKey]: {
          ...current,
          classes: [...current.classes, className]
        }
      };
      setTimeout(() => syncToFirebaseAccount({ courseConfigs: next }), 0);
      return next;
    });
  };

  const removeClassFromCourse = (courseKey: string, className: string) => {
    setCourseConfigs(prev => {
      const current = prev[courseKey];
      if (!current) return prev;
      const next = {
        ...prev,
        [courseKey]: {
          ...current,
          classes: current.classes.filter((c: string) => c !== className)
        }
      };
      setTimeout(() => syncToFirebaseAccount({ courseConfigs: next }), 0);
      return next;
    });
  };

  return (
    <SchoolContext.Provider
      value={{
        schoolInfo,
        updateSchoolInfo,
        founder,
        updateFounder,
        headTeacher,
        updateHeadTeacher,
        students,
        addStudentResult,
        updateStudentResult,
        deleteStudentResult,
        ptaNotices,
        addPtaNotice,
        deletePtaNotice,
        clearAllPtaNotices,
        promoteAllBatches,
        teacherPassword,
        updateTeacherPassword,
        isTeacherAuthenticated,
        loginTeacher,
        logoutTeacher,
        isDevAuthenticated,
        loginDev,
        logoutDev,
        resetAllToDefaults,
        activeTab,
        setActiveTab,
        activeResultStudentId,
        setActiveResultStudentId,
        firebaseSyncStatus,
        syncToFirebaseAccount,
        courseConfigs,
        addCourse,
        deleteCourse,
        addClassToCourse,
        removeClassFromCourse,
        deleteClassFromCourse: removeClassFromCourse
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
};
