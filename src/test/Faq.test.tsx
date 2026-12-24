import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Faq from '../../components/Faq';

describe('Faq', () => {
  it('keeps every answer in the page, even while collapsed', () => {
    const { container } = render(<Faq />);
    const items = container.querySelectorAll('details');
    expect(items.length).toBeGreaterThan(0);
    items.forEach((item) => {
      expect(item).not.toHaveAttribute('open');
      expect(item.querySelector('p')).not.toBeEmptyDOMElement();
    });
  });

  it('says that the app has not launched yet', () => {
    render(<Faq />);
    expect(screen.getByText(/^Not yet\. Join the waitlist/)).toBeInTheDocument();
  });
});
