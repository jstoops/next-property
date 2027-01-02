import { render, screen } from '@testing-library/react';
import ShareButtons from '@/components/ShareButtons';

jest.mock('react-share', () => ({
  FacebookShareButton: ({ url, quote, hashtag, children }) => (
    <button data-testid='facebook' data-url={url} data-quote={quote} data-hashtag={hashtag}>
      {children}
    </button>
  ),
  TwitterShareButton: ({ url, title, hashtags, children }) => (
    <button data-testid='twitter' data-url={url} data-title={title} data-hashtags={hashtags.join(',')}>
      {children}
    </button>
  ),
  WhatsappShareButton: ({ url, title, separator, children }) => (
    <button data-testid='whatsapp' data-url={url} data-title={title} data-separator={separator}>
      {children}
    </button>
  ),
  FacebookIcon: () => <span>Facebook</span>,
  TwitterIcon: () => <span>Twitter</span>,
  WhatsappIcon: () => <span>Whatsapp</span>,
  EmailIcon: () => <span>Email</span>,
}));

describe('ShareButtons', () => {
  it('builds a share url and a hashtag from the property type', () => {
    render(
      <ShareButtons
        property={{ _id: 'prop1', name: 'Cabin on the Lake', type: 'Cabin Or Cottage' }}
      />
    );

    const url = 'https://propertypulse.test/properties/prop1';
    expect(screen.getByText('Share This Property:')).toBeInTheDocument();
    expect(screen.getByTestId('facebook')).toHaveAttribute('data-url', url);
    expect(screen.getByTestId('facebook')).toHaveAttribute('data-quote', 'Cabin on the Lake');
    expect(screen.getByTestId('facebook')).toHaveAttribute(
      'data-hashtag',
      '#CabinOrCottageForRent'
    );
    expect(screen.getByTestId('twitter')).toHaveAttribute(
      'data-hashtags',
      'CabinOrCottageForRent'
    );
    expect(screen.getByTestId('whatsapp')).toHaveAttribute('data-separator', ':: ');
  });

  it('opens an email in a new tab, with the address of the property once', () => {
    render(
      <ShareButtons
        property={{ _id: 'prop1', name: 'Bed & Breakfast', type: 'Room' }}
      />
    );

    const link = screen.getByRole('link', { name: 'Share by email' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    const [, fields] = link.getAttribute('href').split('mailto:?');
    expect(Object.fromEntries(new URLSearchParams(fields))).toEqual({
      subject: 'Bed & Breakfast',
      body: 'Check out this property listing: https://propertypulse.test/properties/prop1',
    });
  });
});
