"use client";

import type { ResumeData } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Mail, Phone, MapPin, Linkedin, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResumePreviewProps {
  formData: ResumeData;
  templateId: string;
}

export function ResumePreview({ formData, templateId }: ResumePreviewProps) {
  const { personalInfo, summary, experience, education, skills } = formData;

  const formatDate = (dateString: string) => {
    if (!dateString || dateString === "Present") return "Current";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      });
    } catch (e) {
      return dateString;
    }
  };

  return (
    <Card
      id="resume-preview"
      className={cn(
        "h-full w-full overflow-auto shadow-2xl transition-all duration-300 print-bg-white print-text-black",
        templateId === "template-1" ? "font-serif" : "font-sans"
      )}
    >
      <CardContent className="p-8 lg:p-12 text-sm">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-primary print-text-black">
            {personalInfo.name || "Your Name"}
          </h1>
          <div className="flex justify-center items-center gap-x-4 gap-y-1 mt-3 text-xs text-muted-foreground flex-wrap print-text-black">
            {personalInfo.email && (
              <a href={`mailto:${personalInfo.email}`} className="flex items-center gap-1.5 hover:text-primary transition-colors">
                <Mail className="h-3 w-3" />
                {personalInfo.email}
              </a>
            )}
             {personalInfo.phone && <Separator orientation="vertical" className="h-4 hidden sm:block" />}
            {personalInfo.phone && (
              <p className="flex items-center gap-1.5">
                <Phone className="h-3 w-3" />
                {personalInfo.phone}
              </p>
            )}
             {personalInfo.address && <Separator orientation="vertical" className="h-4 hidden sm:block" />}
            {personalInfo.address && (
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3" />
                {personalInfo.address}
              </p>
            )}
          </div>
          <div className="flex justify-center items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground flex-wrap print-text-black">
            {personalInfo.linkedin && (
              <a href={personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                <Linkedin className="h-3 w-3" />
                LinkedIn
              </a>
            )}
            {personalInfo.portfolio && <Separator orientation="vertical" className="h-4 hidden sm:block" />}
            {personalInfo.portfolio && (
              <a href={personalInfo.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                <Globe className="h-3 w-3" />
                Portfolio
              </a>
            )}
          </div>
        </header>

        <section>
          <h2 className="text-xl font-bold text-primary mb-2 border-b-2 border-primary/50 pb-1 print-text-black">
            Summary
          </h2>
          <p className="text-foreground/80 print-text-black">{summary}</p>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-bold text-primary mb-2 border-b-2 border-primary/50 pb-1 print-text-black">
            Work Experience
          </h2>
          <div className="space-y-4">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline">
                  <h3 className="font-semibold text-base print-text-black">{exp.jobTitle}</h3>
                  <p className="text-xs text-muted-foreground print-text-black">
                    {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                  </p>
                </div>
                <p className="text-sm text-foreground/90 italic print-text-black">
                  {exp.company} | {exp.location}
                </p>
                <p className="text-sm text-foreground/80 mt-1 print-text-black">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-bold text-primary mb-2 border-b-2 border-primary/50 pb-1 print-text-black">
            Education
          </h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <div key={edu.id}>
                <div className="flex justify-between items-baseline">
                  <h3 className="font-semibold text-base print-text-black">{edu.degree}</h3>
                  <p className="text-xs text-muted-foreground print-text-black">
                     {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                  </p>
                </div>
                <p className="text-sm text-foreground/90 italic print-text-black">
                  {edu.school} | {edu.location}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-bold text-primary mb-2 border-b-2 border-primary/50 pb-1 print-text-black">
            Skills
          </h2>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium print-text-black"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      </CardContent>
    </Card>
  );
}
