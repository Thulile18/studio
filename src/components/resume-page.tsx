"use client";

import { useState } from "react";
import { useForm, useFieldArray, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Image from "next/image";
import { atsResumeOptimization } from "@/ai/flows/ats-resume-optimization";
import type { ResumeData, Template } from "@/lib/types";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ResumePreview } from "@/components/resume-preview";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Briefcase,
  Download,
  GraduationCap,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  User,
  BookText,
  Check,
} from "lucide-react";
import { Icons } from "@/components/icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

const resumeSchema = z.object({
  personalInfo: z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address"),
    phone: z.string().min(1, "Phone number is required"),
    address: z.string().min(1, "Address is required"),
    linkedin: z.string().url().optional().or(z.literal('')),
    portfolio: z.string().url().optional().or(z.literal('')),
  }),
  summary: z.string().min(10, "Summary should be at least 10 characters"),
  experience: z.array(
    z.object({
      id: z.string(),
      jobTitle: z.string().min(1, "Job title is required"),
      company: z.string().min(1, "Company name is required"),
      location: z.string().min(1, "Location is required"),
      startDate: z.string().min(1, "Start date is required"),
      endDate: z.string(),
      description: z.string().min(10, "Description is required"),
    })
  ),
  education: z.array(
    z.object({
      id: z.string(),
      degree: z.string().min(1, "Degree is required"),
      school: z.string().min(1, "School is required"),
      location: z.string().min(1, "Location is required"),
      startDate: z.string().min(1, "Start date is required"),
      endDate: z.string(),
    })
  ),
  skills: z.array(z.string().min(1)),
});

const defaultValues: ResumeData = {
  personalInfo: {
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "123-456-7890",
    address: "123 Main St, Anytown, USA",
    linkedin: "https://www.linkedin.com/in/johndoe",
    portfolio: "https://johndoe.dev",
  },
  summary:
    "Highly motivated and experienced software engineer with a passion for creating innovative solutions. Proficient in full-stack development, with a strong focus on modern web technologies.",
  experience: [
    {
      id: "1",
      jobTitle: "Senior Software Engineer",
      company: "Tech Corp",
      location: "San Francisco, CA",
      startDate: "2020-01-01",
      endDate: "Present",
      description:
        "Led the development of a new microservices-based architecture, improving system scalability and performance by 30%. Mentored junior engineers and conducted code reviews.",
    },
  ],
  education: [
    {
      id: "1",
      degree: "B.S. in Computer Science",
      school: "State University",
      location: "Anytown, USA",
      startDate: "2016-09-01",
      endDate: "2020-05-01",
    },
  ],
  skills: ["JavaScript", "TypeScript", "React", "Node.js", "Python", "SQL"],
};

export function ResumePage() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("template-1");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<string | null>(null);
  const [currentSkill, setCurrentSkill] = useState("");
  
  const { toast } = useToast();

  const form = useForm<ResumeData>({
    resolver: zodResolver(resumeSchema),
    defaultValues,
    mode: "onBlur",
  });

  const {
    fields: experienceFields,
    append: appendExperience,
    remove: removeExperience,
  } = useFieldArray({ control: form.control, name: "experience" });
  const {
    fields: educationFields,
    append: appendEducation,
    remove: removeEducation,
  } = useFieldArray({ control: form.control, name: "education" });
  const {
    fields: skillFields,
    append: appendSkill,
    remove: removeSkill,
  } = useFieldArray({ control: form.control, name: "skills" });


  const templates: Template[] = PlaceHolderImages.map(p => ({
    id: p.id,
    name: p.description,
    imageUrl: p.imageUrl,
    imageHint: p.imageHint,
  }))

  const handleOptimize = async () => {
    setIsOptimizing(true);
    setOptimizationResult(null);

    const formData = form.getValues();
    const resumeText = `
      Name: ${formData.personalInfo.name}
      Contact: ${formData.personalInfo.email}, ${formData.personalInfo.phone}
      Summary: ${formData.summary}
      Experience: ${formData.experience
        .map(
          (exp) =>
            `${exp.jobTitle} at ${exp.company} (${exp.startDate} - ${exp.endDate}): ${exp.description}`
        )
        .join("\n")}
      Education: ${formData.education
        .map((edu) => `${edu.degree} at ${edu.school}`)
        .join("\n")}
      Skills: ${formData.skills.join(", ")}
    `;

    try {
      const result = await atsResumeOptimization({ resumeText });
      setOptimizationResult(result.feedback);
    } catch (error) {
      console.error("Optimization failed:", error);
      toast({
        variant: "destructive",
        title: "Optimization Failed",
        description: "There was an error processing your resume.",
      });
    } finally {
      setIsOptimizing(false);
    }
  };
  
  const handleDownload = () => {
    toast({
      title: "Preparing Download",
      description: "Your resume will be prepared for printing.",
    });
    setTimeout(() => window.print(), 500);
  };

  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && currentSkill.trim() !== '') {
      e.preventDefault();
      appendSkill(currentSkill.trim());
      setCurrentSkill('');
    }
  };

  const watchedData = form.watch();

  return (
    <div className="min-h-screen bg-background font-sans">
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:h-screen">
        <div className="no-print lg:h-screen">
          <ScrollArea className="h-full">
            <div className="p-6 sm:p-8 space-y-6">
              <header className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icons.logo className="h-8 w-8 text-primary" />
                  <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    ResumeFlow
                  </h1>
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={handleOptimize} disabled={isOptimizing} variant="outline">
                    {isOptimizing ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Optimize
                  </Button>
                  <Button onClick={handleDownload}>
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                </div>
              </header>

              <Card>
                <CardHeader>
                  <CardTitle>Templates</CardTitle>
                  <CardDescription>
                    Choose an ATS-friendly template.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {templates.map((template) => (
                      <button
                        key={template.id}
                        onClick={() => setSelectedTemplate(template.id)}
                        className={`relative rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                          selectedTemplate === template.id
                            ? "border-primary ring-2 ring-primary ring-offset-2 ring-offset-background"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <Image
                          src={template.imageUrl}
                          alt={template.name}
                          width={400}
                          height={566}
                          data-ai-hint={template.imageHint}
                          className="aspect-[400/566] object-cover"
                        />
                         {selectedTemplate === template.id && (
                          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                            <div className="bg-primary text-primary-foreground rounded-full p-2">
                              <Check className="h-5 w-5" />
                            </div>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <FormProvider {...form}>
                <Form {...form}>
                  <form className="space-y-6">
                    <Accordion
                      type="multiple"
                      defaultValue={["personal-info"]}
                      className="w-full"
                    >
                      <AccordionItem value="personal-info">
                        <AccordionTrigger className="text-lg font-semibold">
                          <div className="flex items-center gap-3">
                            <User className="h-5 w-5" /> Personal Information
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                             <FormField control={form.control} name="personalInfo.name" render={({ field }) => (
                                <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                              )} />
                              <FormField control={form.control} name="personalInfo.email" render={({ field }) => (
                                <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                              )} />
                              <FormField control={form.control} name="personalInfo.phone" render={({ field }) => (
                                <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                              )} />
                              <FormField control={form.control} name="personalInfo.address" render={({ field }) => (
                                <FormItem><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                              )} />
                              <FormField control={form.control} name="personalInfo.linkedin" render={({ field }) => (
                                <FormItem><FormLabel>LinkedIn Profile</FormLabel><FormControl><Input {...field} placeholder="https://linkedin.com/in/..." /></FormControl><FormMessage /></FormItem>
                              )} />
                              <FormField control={form.control} name="personalInfo.portfolio" render={({ field }) => (
                                <FormItem><FormLabel>Portfolio/Website</FormLabel><FormControl><Input {...field} placeholder="https://your-site.com" /></FormControl><FormMessage /></FormItem>
                              )} />
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                      
                       <AccordionItem value="summary">
                        <AccordionTrigger className="text-lg font-semibold">
                          <div className="flex items-center gap-3">
                            <BookText className="h-5 w-5" /> Professional Summary
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4">
                           <FormField control={form.control} name="summary" render={({ field }) => (
                            <FormItem><FormLabel>Summary</FormLabel><FormControl><Textarea {...field} rows={5} /></FormControl><FormMessage /></FormItem>
                          )} />
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="experience">
                        <AccordionTrigger className="text-lg font-semibold">
                          <div className="flex items-center gap-3">
                            <Briefcase className="h-5 w-5" /> Work Experience
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-4">
                          {experienceFields.map((field, index) => (
                            <Card key={field.id} className="bg-card/50">
                              <CardHeader className="flex flex-row items-center justify-between py-3">
                                <CardTitle className="text-base">Experience {index + 1}</CardTitle>
                                <Button type="button" variant="ghost" size="icon" onClick={() => removeExperience(index)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <FormField control={form.control} name={`experience.${index}.jobTitle`} render={({ field }) => (
                                    <FormItem><FormLabel>Job Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                  )} />
                                  <FormField control={form.control} name={`experience.${index}.company`} render={({ field }) => (
                                    <FormItem><FormLabel>Company</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                  )} />
                                   <FormField control={form.control} name={`experience.${index}.location`} render={({ field }) => (
                                    <FormItem><FormLabel>Location</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                  )} />
                                  <div className="grid grid-cols-2 gap-4">
                                    <FormField control={form.control} name={`experience.${index}.startDate`} render={({ field }) => (
                                      <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name={`experience.${index}.endDate`} render={({ field }) => (
                                      <FormItem><FormLabel>End Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                  </div>
                                </div>
                                <FormField control={form.control} name={`experience.${index}.description`} render={({ field }) => (
                                  <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                              </CardContent>
                            </Card>
                          ))}
                          <Button type="button" variant="outline" onClick={() => appendExperience({ id: Date.now().toString(), jobTitle: '', company: '', location: '', startDate: '', endDate: '', description: '' })}>
                            <Plus className="mr-2 h-4 w-4" /> Add Experience
                          </Button>
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="education">
                        <AccordionTrigger className="text-lg font-semibold">
                          <div className="flex items-center gap-3">
                            <GraduationCap className="h-5 w-5" /> Education
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-4">
                          {educationFields.map((field, index) => (
                             <Card key={field.id} className="bg-card/50">
                              <CardHeader className="flex flex-row items-center justify-between py-3">
                                <CardTitle className="text-base">Education {index + 1}</CardTitle>
                                <Button type="button" variant="ghost" size="icon" onClick={() => removeEducation(index)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                  <FormField control={form.control} name={`education.${index}.degree`} render={({ field }) => (
                                    <FormItem><FormLabel>Degree/Certificate</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                  )} />
                                  <FormField control={form.control} name={`education.${index}.school`} render={({ field }) => (
                                    <FormItem><FormLabel>School/Institution</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                  )} />
                                   <FormField control={form.control} name={`education.${index}.location`} render={({ field }) => (
                                    <FormItem><FormLabel>Location</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                  )} />
                                  <div className="grid grid-cols-2 gap-4">
                                    <FormField control={form.control} name={`education.${index}.startDate`} render={({ field }) => (
                                      <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name={`education.${index}.endDate`} render={({ field }) => (
                                      <FormItem><FormLabel>End Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                  </div>
                              </CardContent>
                            </Card>
                          ))}
                           <Button type="button" variant="outline" onClick={() => appendEducation({ id: Date.now().toString(), degree: '', school: '', location: '', startDate: '', endDate: '' })}>
                            <Plus className="mr-2 h-4 w-4" /> Add Education
                          </Button>
                        </AccordionContent>
                      </AccordionItem>

                      <AccordionItem value="skills">
                        <AccordionTrigger className="text-lg font-semibold">
                           <div className="flex items-center gap-3">
                            <Sparkles className="h-5 w-5" /> Skills
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 space-y-4">
                          <FormItem>
                            <FormLabel>Add a skill</FormLabel>
                            <FormControl>
                              <Input
                                value={currentSkill}
                                onChange={(e) => setCurrentSkill(e.target.value)}
                                onKeyDown={handleAddSkill}
                                placeholder="Type a skill and press Enter"
                              />
                            </FormControl>
                          </FormItem>
                          <div className="flex flex-wrap gap-2">
                             {skillFields.map((field, index) => (
                                <Badge key={field.id} variant="secondary" className="text-sm py-1 pl-3 pr-1">
                                  {form.getValues(`skills.${index}`)}
                                  <button type="button" onClick={() => removeSkill(index)} className="ml-2 rounded-full hover:bg-muted-foreground/20 p-0.5">
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </Badge>
                             ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                    </Accordion>
                  </form>
                </Form>
              </FormProvider>
            </div>
          </ScrollArea>
        </div>

        <div className="lg:h-screen bg-secondary/50 p-4 sm:p-8 print-area">
          <div className="h-full w-full">
            <ResumePreview formData={watchedData} templateId={selectedTemplate} />
          </div>
        </div>
      </div>

       <Dialog open={!!optimizationResult} onOpenChange={() => setOptimizationResult(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              ATS Optimization Feedback
            </DialogTitle>
            <DialogDescription>
              Here are AI-powered suggestions to improve your resume's ATS compatibility.
            </DialogDescription>
          </DialogHeader>
          <Separator />
          <ScrollArea className="max-h-[60vh] p-1">
            <div className="prose prose-sm dark:prose-invert whitespace-pre-wrap p-4 bg-muted/50 rounded-md">
              {optimizationResult}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
