// Placeholders: replace the ABN and phone with Advanced Air Parts Pty Ltd's real details.
export const site = {
  name: 'AirVault',
  company: 'Advanced Air Parts Pty Ltd',
  phone: '+61 2 9000 1234',
  abn: '12 345 678 910',
  address: 'Guildford NSW 2161',
  links: [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'Trade Account', to: '/trade' },
    { label: 'Contact', to: '/contact' },
  ],
};

export const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;
