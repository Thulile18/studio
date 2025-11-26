export type PersonalInfo = {
  name: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  portfolio: string;
};

export type Experience = {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
};

export type Education = {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
};

export type ResumeData = {
  personalInfo: PersonalInfo;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
};

export type Template = {
  id: string;
  name: string;
  imageUrl: string;
  imageHint: string;
};
