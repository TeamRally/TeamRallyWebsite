import type { ReactNode } from 'react';

interface LegalPageProps {
  /** Text from the legal folder. The app has the same text, so change both together. */
  text: string;
}

const EMAIL = 'contact.teamrally@gmail.com';

/** Turns our email address into a link. */
function withLinks(line: string): ReactNode {
  const [before, ...after] = line.split(EMAIL);
  if (after.length === 0) return line;
  return (
    <>
      {before}
      <a href={`mailto:${EMAIL}`} className="text-[#C2274B] underline">
        {EMAIL}
      </a>
      {after.join(EMAIL)}
    </>
  );
}

/** The files only use headings, list items and paragraphs, one on each line. */
function toElements(text: string): ReactNode[] {
  const elements: ReactNode[] = [];
  let items: ReactNode[] = [];
  const endList = () => {
    if (items.length === 0) return;
    elements.push(
      <ul key={elements.length} className="list-disc pl-6 mb-4 space-y-2">
        {items}
      </ul>
    );
    items = [];
  };

  for (const line of text.split('\n').map((part) => part.trim())) {
    if (!line) continue;
    if (line.startsWith('- ')) {
      items.push(<li key={items.length}>{withLinks(line.slice(2))}</li>);
      continue;
    }
    endList();
    const key = elements.length;
    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={key} className="text-2xl font-bold text-gray-900 mt-8 mb-3">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith('# ')) {
      elements.push(
        <h1 key={key} className="text-4xl font-bold text-gray-900 mb-4">
          {line.slice(2)}
        </h1>
      );
    } else {
      elements.push(
        <p key={key} className="mb-4">
          {withLinks(line)}
        </p>
      );
    }
  }
  endList();
  return elements;
}

export default function LegalPage({ text }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
          <a href="/" className="inline-flex items-center space-x-3">
            <img
              src="https://i.postimg.cc/BZ28Kjfj/Group-64702-(1).png"
              alt=""
              className="h-10 w-auto"
            />
            <span className="text-xl font-bold text-gray-900">TeamRally</span>
          </a>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 text-gray-700 leading-relaxed">
        {toElements(text)}
      </main>
      <footer className="border-t border-gray-200 py-6 text-center text-sm">
        <a href="/terms/" className="text-gray-600 hover:text-[#C2274B] mx-3">
          Terms of use
        </a>
        <a href="/privacy/" className="text-gray-600 hover:text-[#C2274B] mx-3">
          Privacy policy
        </a>
      </footer>
    </div>
  );
}
