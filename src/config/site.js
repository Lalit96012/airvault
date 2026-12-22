// Placeholders: replace the ABN and phone with Advanced Air Parts Pty Ltd's real details.
export const site = {
  name: 'AirVault',
  company: 'Advanced Air Parts Pty Ltd',
  phone: '+61 2 0000 0000',
  abn: 'XX XXX XXX XXX',
  address: 'Guildford NSW 2161',
  links: [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'Trade Account', to: '/trade' },
    { label: 'Contact', to: '/contact' },
  ],
};

export const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;
