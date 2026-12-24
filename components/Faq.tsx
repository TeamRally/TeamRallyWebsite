import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'What is TeamRally?',
    answer:
      'TeamRally is an app for finding local pickup games, players, and teams. It brings your sports community into one place, so you can play more without juggling group chats or multiple apps.'
  },
  {
    question: 'Is TeamRally available yet?',
    answer:
      "Not yet. Join the waitlist and we'll notify you as soon as TeamRally launches in your area."
  },
  {
    question: 'Which sports can I play?',
    answer:
      'Sports like basketball, soccer, pickleball, volleyball, and running. Tell us what you play when you join the waitlist.'
  },
  {
    question: 'Do I need to be experienced?',
    answer:
      "No. Whether you're a beginner or a seasoned athlete, TeamRally is designed to help you find games at your skill level."
  },
  {
    question: 'Can I organize games or recruit for my team?',
    answer:
      'Yes. Organizers will be able to create games, promote events, track RSVPs, and recruit local players.'
  },
  {
    question: 'How do I become a beta tester?',
    answer: 'Join the waitlist and choose "Yes, I\'m interested!" when asked about beta testing.'
  }
];

export default function Faq() {
  return (
    <section id="faq" className="py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-12 text-center">
          Frequently Asked Questions
        </h2>

        <div className="space-y-4">
          {faqs.map((faq) => (
            <details key={faq.question} className="group bg-gradient-to-br from-pink-50 to-red-50 rounded-2xl">
              <summary className="flex items-center justify-between gap-4 p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-2xl">
                <h3 className="text-lg font-bold text-gray-900">{faq.question}</h3>
                <ChevronDown className="flex-shrink-0 text-[#C2274B] transition-transform group-open:rotate-180" size={24} />
              </summary>
              <p className="px-6 pb-6 text-gray-700 leading-relaxed">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
