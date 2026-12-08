'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { Button, Card, Input, Textarea } from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { toast } from 'sonner';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  mobile: z.string().min(10, 'Enter a valid 10-digit mobile number'),
  topic: z.string().min(3, 'Enter a short subject'),
  message: z.string().min(10, 'Please share at least 10 characters'),
});

type ContactForm = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async () => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));
    setSubmitting(false);
    reset();
    toast.success('Message received! Our Kisan Support team will call you back shortly.');
  };

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
            Contact &amp; Kisan Helpdesk
          </h1>
          <p className="text-sm text-ink-600 mt-1">
            Questions about orders, bulk supplies, or the Agent Program? We’re
            here 7 days a week.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <Card padding="md" className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-ink-900">Toll-Free Helpline</p>
                <p className="text-sm text-primary-800 font-semibold mt-0.5">
                  +91 1800-202-4744
                </p>
                <p className="text-xs text-ink-400">Mon–Sun, 7:00 AM – 9:00 PM IST</p>
              </div>
            </Card>

            <Card padding="md" className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-ink-900">Email Support</p>
                <p className="text-sm text-primary-800 font-semibold mt-0.5">
                  support@agronexa.in
                </p>
                <p className="text-xs text-ink-400">Response within 4 business hours</p>
              </div>
            </Card>

            <Card padding="md" className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-ink-900">Head Office</p>
                <p className="text-sm text-ink-600 mt-0.5">
                  Krishi Tech Park, Baner Road, Pune, Maharashtra – 411045
                </p>
              </div>
            </Card>

            <a
              href="https://wa.me/919823456789?text=Hello%20Agronexa%20Support"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full h-12 rounded-2xl bg-[#25D366] hover:bg-[#1EB957] text-white font-bold text-sm shadow-soft transition-colors"
            >
              <MessageCircle className="w-5 h-5" /> Chat Instantly on WhatsApp
            </a>
          </div>

          <Card padding="lg" className="lg:col-span-7">
            <h2 className="text-lg font-bold text-ink-900 mb-4">
              Send Us a Message
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  placeholder="e.g. Ramesh Patil"
                  error={errors.name?.message}
                  {...register('name')}
                />
                <Input
                  label="Mobile Number"
                  leftAddon="+91"
                  placeholder="98234 56789"
                  error={errors.mobile?.message}
                  {...register('mobile')}
                />
              </div>
              <Input
                label="Subject"
                placeholder="Order inquiry / Agent payout help"
                error={errors.topic?.message}
                {...register('topic')}
              />
              <Textarea
                label="Message"
                placeholder="Tell us how we can assist you..."
                error={errors.message?.message}
                {...register('message')}
              />
              <Button
                type="submit"
                loading={submitting}
                rightIcon={<Send className="w-4 h-4" />}
              >
                Submit Inquiry
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
