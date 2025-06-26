import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Mail, Phone } from "lucide-react";

const faqItems = [
  {
    question: "What is crop adoption?",
    answer: "Crop adoption is a model where you, as a sponsor, provide financial support for a specific crop grown by a rural farmer. Your contribution helps cover costs like seeds, fertilizer, and equipment, directly impacting the farmer's livelihood and the success of their harvest."
  },
  {
    question: "How do I choose a farmer or crop to support?",
    answer: "You can browse our Crop Catalog to see all available crops. You can filter by crop type, region, or explore our Featured Farmers on the homepage. Each farmer profile provides details about their story, practices, and specific needs to help you make an informed choice."
  },
  {
    question: "What do I get as a sponsor?",
    answer: "As a sponsor, you receive regular updates from the farmer you support, including photos and stories about the crop's progress. You can also view your impact metrics on your Sponsor Dashboard and generate AI-powered reports summarizing the positive effects of your contribution."
  },
  {
    question: "Is my contribution a donation or an investment?",
    answer: "Your contribution is considered a donation to support the farmer and their community. While it fosters economic growth, it is not a financial investment with a direct monetary return to you. The return is the social and environmental impact you create."
  },
  {
    question: "How can I be sure my money reaches the farmer?",
    answer: "AgriAdopt has a rigorous vetting process for all our partner farmers. We work with trusted local organizations to ensure that 100% of your sponsorship (minus a small platform fee for operations) is disbursed for the intended purpose. We provide transparent tracking on your dashboard."
  }
];

export default function HelpPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 md:px-6 md:py-16">
      <div className="space-y-2 text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Help & Support</h1>
        <p className="text-muted-foreground md:text-xl/relaxed">
          Have questions? We're here to help. Find answers to common questions below or contact us directly.
        </p>
      </div>

      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-6 text-center">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full">
          {faqItems.map((item, index) => (
            <AccordionItem key={index} value={`item-${index + 1}`}>
              <AccordionTrigger className="text-lg text-left">{item.question}</AccordionTrigger>
              <AccordionContent className="text-base text-foreground/80">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-4">Still need help?</h2>
        <p className="text-muted-foreground mb-6">Our support team is happy to assist you.</p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-8">
            <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-primary" />
                <a href="mailto:support@agriadopt.com" className="hover:underline">support@agriadopt.com</a>
            </div>
            <div className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                <span>+1 (555) 123-4567</span>
            </div>
        </div>
      </div>
    </div>
  );
}
