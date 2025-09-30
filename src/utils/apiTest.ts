// Test utility to verify API call structure
import { CreateChildDto, Gender, EducationType, formatDateForAPI } from '@/services/api';

// Test data structure for API call
export const createTestChildData = (): CreateChildDto => {
  const testDate = new Date();
  testDate.setFullYear(testDate.getFullYear() - 8); // 8 years old

  return {
    firstName: "Test",
    lastName: "Child",
    dateOfBirth: formatDateForAPI(testDate),
    gender: Gender.Male,
    schoolInfo: {
      schoolName: "Test Elementary School",
      educationType: EducationType.PublicSchool,
      grade: "3rd Grade",
      className: null,
    },
    dailySchedule: {
      wakeUpTime: "07:00",
      sleepTime: "21:00",
      schoolStartTime: "08:00",
      schoolEndTime: "15:00",
      studyTime: "16:00",
      playTime: "17:00",
    },
    watcherId: null,
    reviewerId: null,
  };
};

// Log the test data structure for verification
export const logTestData = () => {
  const testData = createTestChildData();
  console.log('Test CreateChildDto structure:', JSON.stringify(testData, null, 2));
  return testData;
};
