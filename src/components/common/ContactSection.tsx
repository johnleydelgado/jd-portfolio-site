"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CheckCircle, Github, Linkedin, Mail, MapPin, Send } from "lucide-react";
import { HeroBackdrop } from "@/components/common/HeroBackdrop";

const email = "gamer.section102@gmail.com";

const fieldClass =
  "w-full rounded-xl border border-white/15 bg-[#070914]/70 px-4 py-3.5 text-white placeholder:text-slate-500 transition-colors duration-200 focus:border-sky focus:outline-none focus:ring-2 focus:ring-sky/25";
const labelClass = "mb-2 block text-sm font-medium text-slate-300";

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);

  // There is no server behind this form: it opens the visitor's email app with the message filled in.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(
      formData.subject || "Portfolio Contact"
    )}&body=${encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
    )}`;
    window.location.href = mailtoLink;
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative isolate overflow-hidden border-t border-border py-24 lg:py-36"
    >
      {/* The hero's scene again, inverted: blueprint by default, the finished render under the cursor */}
      <HeroBackdrop
        containerRef={sectionRef}
        base="/hero/backdrop-blueprint.webp"
        reveal="/hero/backdrop.webp"
        variant="closing"
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-x-16 gap-y-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <h2 className="font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight text-white md:text-7xl">
            Let&apos;s work
            <br />
            together
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-200">
            Have a project in mind? I&apos;m open to new opportunities, and happy to talk an
            idea through before anything is decided.
          </p>

          <p className="mt-8 flex items-center gap-3 text-white">
            <span className="relative flex h-2.5 w-2.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            Available for work
          </p>

          <dl className="mt-10 space-y-6 border-t border-white/15 pt-8">
            <div>
              <dt className="flex items-center gap-2 text-sm text-slate-300">
                <Mail className="h-4 w-4" aria-hidden />
                Email
              </dt>
              <dd className="mt-1">
                <Link
                  href={`mailto:${email}`}
                  className="break-all text-xl font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {email}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-sm text-slate-300">
                <MapPin className="h-4 w-4" aria-hidden />
                Based in
              </dt>
              <dd className="mt-1 text-xl font-medium text-white">Philippines</dd>
              <dd className="text-slate-300">Available for remote work worldwide</dd>
            </div>
          </dl>

          <div className="mt-8 flex gap-3">
            <Link
              href="https://github.com/johnleydelgado"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Github className="h-5 w-5" />
            </Link>
            <Link
              href="https://www.linkedin.com/in/johnley-delgado-698348262/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Linkedin className="h-5 w-5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-white/15 bg-[#0a0d1c]/80 p-7 backdrop-blur-md sm:p-10">
            <h3 className="font-display text-2xl font-bold text-white">Send a message</h3>

            {isSubmitted ? (
              <div className="flex flex-col items-center py-16 text-center" role="status">
                <CheckCircle className="mb-5 h-14 w-14 text-emerald-400" aria-hidden />
                <p className="font-display text-2xl font-bold text-white">Your email app is opening</p>
                <p className="mt-2 text-slate-300">Send the message from there to reach me.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className={labelClass}>
                      Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      autoComplete="name"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className={fieldClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className={labelClass}>
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    placeholder="Project inquiry"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label htmlFor="message" className={labelClass}>
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    placeholder="Tell me about your project"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className={`${fieldClass} resize-none`}
                  />
                </div>

                <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 font-display text-lg font-medium tracking-wide text-black transition-colors duration-300 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Send className="h-4 w-4" aria-hidden />
                    Send message
                  </button>
                  <p className="text-sm text-slate-400">
                    Opens your email app with the message filled in.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
