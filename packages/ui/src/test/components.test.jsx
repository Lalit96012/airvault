import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import CallButton from '../components/CallButton.jsx';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import Modal from '../components/Modal.jsx';
import { site, telHref } from '../config/site.js';

const wrap = (ui, path = '/') => render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>);

test('Header renders links, marks the current page and toggles the mobile menu', async () => {
  wrap(<Header name="AirVault" links={site.links} />, '/shop');
  expect(screen.getAllByRole('link')).toHaveLength(site.links.length + 1);
  expect(screen.getByRole('link', { name: 'Shop' })).toHaveAttribute('aria-current', 'page');
  const menu = screen.getByRole('button', { name: 'Menu' });
  expect(menu).toHaveAttribute('aria-expanded', 'false');
  await userEvent.click(menu);
  expect(screen.getByRole('button', { name: 'Close' })).toHaveAttribute('aria-expanded', 'true');
});

test('Footer shows Guildford and ABN details', () => {
  render(<Footer {...site} />);
  expect(screen.getByText(/Guildford NSW 2161/)).toBeInTheDocument();
  expect(screen.getByText(/ABN/)).toBeInTheDocument();
});

test('CallButton links to a clean tel: number', () => {
  render(<CallButton phone="+61 2 9000 1234" />);
  expect(screen.getByRole('link')).toHaveAttribute('href', 'tel:+61290001234');
  expect(telHref('(02) 9000 1234')).toBe('tel:0290001234');
});

test('Button is a link when given `to`, otherwise a button', () => {
  wrap(<><Button to="/shop">Go</Button><Button>Save</Button></>);
  expect(screen.getByRole('link', { name: 'Go' })).toHaveAttribute('href', '/shop');
  expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
});

test('Input links its label and exposes errors', () => {
  render(<Input label="Email" error="Required" />);
  const input = screen.getByLabelText('Email');
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAccessibleDescription('Required');
});

test('Modal renders only when open and closes on Escape', async () => {
  const onClose = vi.fn();
  const { rerender } = render(<Modal open={false} onClose={onClose} title="Hi">Body</Modal>);
  expect(screen.queryByRole('dialog')).toBeNull();
  rerender(<Modal open onClose={onClose} title="Hi">Body</Modal>);
  expect(screen.getByRole('dialog', { name: 'Hi' })).toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalled();
});
